---
name: resolve-user-story-comments
description: Works through the open comments in the Mi user stories Google Doc (the document linked from docs/stages/stage-1-5-mockup.md). It sorts every comment into applicable, contradictory, or unclear, asks the user about each one with ready-made answers (confirm the change, change plan.md or keep it, pick a clarification), and then edits the stories and drafts the replies to match. Use it whenever someone asks to process, apply, resolve, go through, or "deal with" comments or feedback on the user stories, update the user stories from comments, or sync the stories after a review, even if they don't name the document or say "comments".
---

# Resolve user story comments

The user stories for the Stage 1.5 mockup live in one Google Doc, and it is the only copy. Collaborators ask for changes by commenting on it. This skill turns those comments into edits, but the user decides every one: you sort the comments, put each one in front of the user with answers they can pick with one click, and change the document only as they answered. A comment that contradicts the plan is never applied quietly: the user decides whether the plan changes or the comment is turned down.

## What you need

- **The Google Docs connector** (`read_doc`, `update_doc`). Without it, stop and tell the user to connect Google Docs at claude.ai; don't work from a pasted copy.
- **The `google-workspace` skill and its `references/docs.md`.** Read them before the first edit. They explain how positions, revision guards, and styles work in the Docs API, and they hold the `docs_index.py` helper used below.
- **The document ID.** Take it from the link in the "User stories" section of `docs/stages/stage-1-5-mockup.md` (the part after `/d/`), unless the user gives another link.

## The rules the stories must keep

Read these before judging any comment, so that you know what "contradictory" means here:

- `docs/stages/stage-1-5-mockup.md`: the scope of the mockup (for example: no backend, no real authentication, nothing saved, company screens show aggregated results only).
- `plan.md`, sections 1.1 (product summary) and 1.9 (security and privacy), and section 1.12 (open decisions).
- The stories themselves: their IDs, roles, and what each one already promises.

The format of a story, which every edit keeps: one paragraph, a bold label `US-NN Short name.` followed by a normal-weight sentence "As a/an <role>, I want <what>, so that <why>." Stories sit under a Heading 1 per role.

## Workflow

### 1. Read the document and the comments

Call `read_doc` with `commentsIncluded: true`. Keep the `revisionId`. Work only on comments whose `status` is `OPEN`. For each one note its `commentId`, author, text, any replies, the quoted text (`plainTextQuote`), and the anchor range (`commentAnchors`), and find which story the range falls in.

If the result was saved to a file, run `docs_index.py outline` on it (see the google-workspace reference) to get paragraph positions instead of reading the JSON by eye.

### 2. Sort the comments into three categories

Put every open comment into exactly one category:

| Category | When |
|---|---|
| **Applicable** | A clear change request that fits the rules above and doesn't clash with another open comment. You know exactly what the new text will be. |
| **Contradictory** | Applying it would break a rule in `plan.md` or the stage scope, conflict with another story, or conflict with another open comment. |
| **Unclear** | It can be read more than one reasonable way, or it doesn't say what should change. |

How to recognise a contradiction, with examples from these stories:

- **Against the plan or the stage scope.** "Show the company which employees completed the survey" breaks the rule that company views show aggregated results only. "Let users reset their password by email" needs real authentication, which the mockup leaves out.
- **Against another story.** Making invite codes never expire, while another story relies on expired codes being refused.
- **Against another open comment.** Two comments asking for opposite things on the same story. Ask about them together, as one decision.
- **Against an open decision.** A comment that would settle something listed in `plan.md` 1.12 (for example by fixing the currency).

Comments that ask for nothing (a test, a "+1", a remark, something the document already says) are not put in front of the user as questions. List them at the end of the summary with the one-line reply you suggest.

When in doubt between Applicable and one of the other two, choose the other one: a question costs the user one click, while a wrong edit to the only copy of the stories may go unnoticed.

### 3. Ask the user about every comment

Before asking, show a short summary: how many comments are in each category, then each comment in one line (category, the quoted text it sits on, the comment, and the author). Then ask, category by category, in this order: applicable, contradictory, unclear.

Use the question tool (`AskUserQuestion`) so the user answers with a click. It takes up to four questions per call and two to four options per question, and it always adds an "Other" option for a typed answer, so don't add one. Put your recommended option first and mark it "(Recommended)". Write each question so it makes sense on its own: the user may see only the question, not your summary. Name the story ID, quote the comment, and say what would change.

**Applicable.** One question per comment, showing the exact new text:
- "Apply" (Recommended): states the change, for example `US-06: "invite code" becomes "invite link", also in US-02`.
- "Don't apply": the comment gets a reply instead.

With more than four applicable comments, ask the first question as "Apply all N changes as listed?" with "Apply all" and "Let me pick", and ask one by one only if the user picks.

**Contradictory.** One question per comment (or per group of comments that ask for the same thing), saying what it contradicts, with the section:
- "Change the plan": `plan.md` (or the stage document) is changed so the comment fits, and then the story is changed. Name the rule that would change.
- "Keep the plan": the story stays as it is, and the comment gets a reply that explains why.
- When there is a middle way that fits the plan (for example showing the number of completions instead of names), offer it as a third option.

**Unclear.** One question per comment, with two or three concrete readings as options, each with the story text it would lead to. The user picks one, or types a different answer in "Other". If no reading is good enough to offer, ask the plain question and let the user type the answer.

If the question tool is not available, ask the same questions as a numbered list with lettered options (`1a`, `1b`, ...), and tell the user they can answer in one line, for example `1a 2b 3: only the challenge dates`.

### 4. Change the plan, if the user chose it

For every "Change the plan" answer, change `plan.md` (or the stage document) in the `general` repository before you touch the story, following `CLAUDE.md`: the change on a branch, a new changelog entry that names the user's decision as its source, `scripts/doc-hash.sh` run before the commit. If the rule is listed as an open decision in `plan.md` 1.12, move the answer into the right section and remove the item. Check the rest of `plan.md` for text that the change contradicts and fix it too. Tell the user which branch the plan change is on; a plan change still needs its own pull request and review.

### 5. Edit the document

Make every edit the user approved, in one `update_doc` batch, guarded with `writeControl.requiredRevisionId` from your read, with the requests ordered from the highest index to the lowest so earlier inserts don't shift later ones. That includes applicable comments marked "Apply", contradictory comments where the plan changed or the user chose a middle way, and unclear comments where the user chose or typed an answer.

- **Change only the words that need to change.** Replace a phrase, not the whole paragraph. A comment is anchored to its text: replacing all of the commented text deletes the comment thread, which removes the record of the request.
- **Keep terms consistent across stories.** When a comment renames something (a role, "invite code" to "invite link"), change it everywhere it means the same thing: the heading, every story that uses it, and the intro. A story that says "code" next to one that says "link" would look like two different features. Mention the other places in the reply.
- **Keep the format.** The `US-NN Name.` label stays bold and the sentence stays normal weight. After an insert, check that new text didn't pick up the bold of the label.
- **IDs never change.** The mockup names its screens after story IDs, so renumbering would silently break that link. A new story takes the number after the highest ID in the document and goes at the end of its role's section. A removed story leaves a gap, and its number is not given to another story.
- **A new role** gets its own Heading 1, placed after the existing roles.
- **Keep the voice.** New text follows the existing stories: short, plain, English, one sentence per story.

If the batch is rejected because the revision changed, read again, re-check the comments (someone may have edited or added one), and rebuild the batch. Never drop the guard.

### 6. Reply to the comments

Write one reply per open comment, matching what the user decided:

- **Changed:** what changed, in one line, for example "Done: US-06 now uses an invite link (US-02 too)." Resolve the thread.
- **Kept the plan:** what the comment contradicts and why the story stays, for example "Kept as is: plan.md 1.9 says company views show aggregated results only, never employee names." Leave the thread open, so the commenter can answer.
- **Plan changed:** what changed in the plan and the story, and that the plan change is waiting for review. Resolve the thread once the plan change is merged; until then leave it open.
- **Not applied:** a short reason, if the user gave one. Leave it open.
- **Nothing asked:** the one-line reply from the summary. Resolve it only if it is plainly a test or a "+1".

Replies go to people who weren't in this conversation, so write them as complete, polite sentences with no references to "the user" or to this session.

The Google Docs connector cannot post replies or resolve threads. If this session has another tool that can reply to and resolve comments on a Google Doc (for example a Google Drive tool for comments), use it. Otherwise give the user, in your final message, a list they can work through in the document: for each comment, the quoted text it sits on, the reply to paste, and whether to resolve it. Say plainly that you could not post them yourself.

### 7. Verify

Read the document again with `read_doc` and check:

- each approved edit is in the text, and nothing else changed;
- every story still has its bold label, the "As a ..., I want ..., so that ..." sentence, and an unchanged ID;
- the threads you didn't mean to touch are still anchored (their `commentAnchors` still exist).

If something is off, fix it with one more guarded batch.

### 8. Report

End with a short table, one row per comment: the quoted text, the category, the user's answer, and what you did (the change, or the reply). Then list anything the user still has to do: replies to paste, threads to resolve, the plan change to review. If a story was added, removed, or renamed, add that the mockup's screens need the same change.

## Dry run

If the user asks what would happen without changing anything ("dry run", "just show me", "what would you do with the comments"), do steps 1 and 2 and show the summary from step 3 with the options you would offer, without asking and without calling `update_doc`.
