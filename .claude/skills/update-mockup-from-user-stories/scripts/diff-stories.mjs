#!/usr/bin/env node
// Compares the user stories in a saved read_doc result with the USER_STORIES
// list in the mockup, and lists the open comments. Changes nothing.
// Usage: node diff-stories.mjs <read_doc result file> <mockup/index.html>
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function fail(message) {
  console.log(`FAILED: ${message}`);
  process.exit(2);
}

const [docPath, mockupPath] = process.argv.slice(2);
if (!docPath || !mockupPath) fail('usage: diff-stories.mjs <read_doc result file> <mockup/index.html>');

const clean = s => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ').trim();

function readDocument(path) {
  let doc;
  try { doc = JSON.parse(readFileSync(path, 'utf8')); } catch (e) { fail(`cannot read the document: ${e.message}`); }
  doc = doc.content ?? doc;
  const body = (doc.tabs?.[0]?.documentTab ?? doc).body?.content;
  if (!body) fail('the file has no document body, so it is not a read_doc result');
  // Without the comments, "no open comments" would be a guess.
  if (doc.commentsViewMode === 'COMMENTS_VIEW_MODE_OMITTED' || !('comments' in doc || 'commentsViewMode' in doc)) {
    fail('the result has no comments, read the document with commentsIncluded: true');
  }

  const stories = [];
  const unreadable = [];
  let role = '';
  for (const { paragraph } of body) {
    if (!paragraph) continue;
    // A pending suggestion is not part of the text until someone accepts it.
    const text = clean(paragraph.elements
      .filter(e => e.textRun && !e.textRun.suggestedInsertionIds?.length)
      .map(e => e.textRun.content).join(''));
    if (paragraph.paragraphStyle?.namedStyleType === 'HEADING_1') { role = text; continue; }
    if (!/^US-/.test(text)) continue;
    const m = text.match(/^(US-\d+) ([^.]+)\. (.+)$/);
    if (m) stories.push({ id: m[1], role, name: m[2], text: m[3] });
    else unreadable.push(text);
  }
  if (!stories.length) fail('no user stories found in the document');
  if (unreadable.length) fail(`not in the form "US-NN Name. Text": ${unreadable.join(' | ')}`);
  return { stories, open: (doc.comments ?? []).filter(c => c.status === 'OPEN') };
}

function readMockup(path) {
  let html;
  try { html = readFileSync(path, 'utf8'); } catch (e) { fail(`cannot read the mockup: ${e.message}`); }
  const m = html.match(/const USER_STORIES = (\[[\s\S]*?\n\]);/);
  if (!m) fail('no USER_STORIES list in the mockup');
  try {
    return Array.from(runInNewContext(m[1], {}, { timeout: 1000 }), s => (
      { id: s.id, role: clean(s.role), name: clean(s.name), text: clean(s.text) }));
  } catch (e) { fail(`cannot read USER_STORIES: ${e.message}`); }
}

function byId(stories, where) {
  const map = new Map();
  for (const s of stories) {
    if (map.has(s.id)) fail(`${s.id} is twice in the ${where}`);
    map.set(s.id, s);
  }
  return map;
}

const { stories, open } = readDocument(docPath);
const now = byId(stories, 'document');
const before = byId(readMockup(mockupPath), 'mockup');
const out = [];

for (const [id, s] of now) {
  const old = before.get(id);
  if (!old) { out.push(`ADDED ${id} (${s.role}) ${s.name}`, `+ ${s.text}`, ''); continue; }
  const fields = ['role', 'name', 'text'].filter(f => old[f] !== s[f]);
  if (!fields.length) continue;
  out.push(`CHANGED ${id} (${s.role}) ${s.name}`);
  for (const f of fields) out.push(`- ${f}: ${old[f]}`, `+ ${f}: ${s[f]}`);
  out.push('');
}
for (const [id, s] of before) {
  if (!now.has(id)) out.push(`REMOVED ${id} (${s.role}) ${s.name}`, `- ${s.text}`, '');
}

console.log('## Story differences (- mockup, + document)');
console.log(out.length ? out.join('\n').trimEnd() : 'NONE');
console.log(`\n## Open comments: ${open.length}`);
for (const c of open) {
  const posts = [c.headPost, ...(c.replies ?? [])].filter(p => p?.content);
  const last = posts.at(-1);
  console.log(`* on "${clean(c.plainTextQuote ?? '')}", last message by ${last?.author?.displayName ?? 'unknown'}: ${clean(last?.content ?? '')}`);
}
