---
name: resolve-user-story-comments
description: Works through the open comments in the Mi user stories Google Doc (the document linked from docs/stages/stage-1-5-mockup.md). For each comment it either changes the user stories as asked, or, when the request contradicts the other stories, the plan, the stage scope, or another comment, leaves the document unchanged and answers the comment. Use it whenever someone asks to process, apply, resolve, go through, or "deal with" comments or feedback on the user stories, update the user stories from comments, or sync the stories after a review, even if they don't name the document or say "comments".
---

# Resolve user story comments

The user stories for the Stage 1.5 mockup live in one Google Doc, and it is the only copy. Collaborators ask for changes by commenting on it. This skill turns those comments into edits, but only edits that keep the stories consistent: a comment that would make the stories contradict themselves, the plan, or the stage scope is answered instead of applied, because a silent half-fix there is worse than a clear question back to the commenter.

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

### 2. Decide what to do with each comment

Put every open comment into exactly one group:

| Group | When | What happens |
|---|---|---|
| **Apply** | A clear change request that fits the rules above and doesn't clash with any other open comment. | The document is changed. |
| **Contradictory** | Applying it would break a rule above, conflict with another story, or conflict with another open comment. | No change. A reply says what it conflicts with and asks the commenter to decide. |
| **Unclear** | You can read it more than one reasonable way, or it doesn't say what should change. | No change. A reply asks the one question that would make it clear. |
| **Question or remark** | It asks something or comments without asking for a change. | No change. A reply answers it. |
| **Already done or no-op** | The document already says what is asked, or it is a test or "+1". | No change. A short reply says so. |

How to recognise a contradiction, with examples from these stories:

- **Against the plan or the stage scope.** "Show the company which employees completed the survey" breaks the rule that company views show aggregated results only. "Let users reset their password by email" needs real authentication, which the mockup leaves out.
- **Against another story.** Making US-06 invite codes never expire, while another story relies on expired codes being refused.
- **Against another open comment.** Two comments asking for opposite things on the same story. Apply neither; reply on both and point each to the other.
- **Against an open decision.** A comment that would settle something listed in `plan.md` 1.12 (for example by fixing the currency) is not something a story edit can decide. Reply that it is an open decision and leave the text as it is.

When in doubt between Apply and Contradictory or Unclear, choose not to apply. A reply costs the commenter a minute; a wrong edit to the only copy of the stories costs a review round and may go unnoticed.

### 3. Edit the document

Make all the Apply edits in one `update_doc` batch, guarded with `writeControl.requiredRevisionId` from your read, with the requests ordered from the highest index to the lowest so earlier inserts don't shift later ones.

- **Change only the words that need to change.** Replace a phrase, not the whole paragraph. A comment is anchored to its text: replacing all of the commented text deletes the comment thread, which removes the record of the request.
- **Keep terms consistent across stories.** When a comment renames something (a role, "invite code" to "invite link"), change it everywhere it means the same thing: the heading, every story that uses it, and the intro. A story that says "code" next to one that says "link" would look like two different features. Mention the other places in the reply.
- **Keep the format.** The `US-NN Name.` label stays bold and the sentence stays normal weight. After an insert, check that new text didn't pick up the bold of the label.
- **IDs never change.** The mockup names its screens after story IDs, so renumbering would silently break that link. A new story takes the number after the highest ID in the document and goes at the end of its role's section. A removed story leaves a gap, and its number is not given to another story.
- **A new role** gets its own Heading 1, placed after the existing roles.
- **Keep the voice.** New text follows the existing stories: short, plain, English, one sentence per story.

If the batch is rejected because the revision changed, read again, re-check the comments (someone may have edited or added one), and rebuild the batch. Never drop the guard.

### 4. Reply to the comments

Write one reply per open comment you handled:

- **Applied:** what changed, in one line, for example "Done: US-06 codes now expire after 30 days." Then resolve the thread.
- **Contradictory:** what it conflicts with and where ("This would show employee names to the company, which plan.md 1.9 rules out for company views."), then the choice the commenter has ("Should the company see only the number of completions instead?"). Leave the thread open.
- **Unclear:** the one question that would settle it. Leave it open.
- **Question or remark:** the answer. Leave it open unless the answer fully closes it.
- **Already done or no-op:** a one-line note. Resolve it only if it is plainly a test or a "+1".

Replies go to people who weren't in this conversation, so write them as complete, polite sentences with no references to "the user" or to this session.

The Google Docs connector cannot post replies or resolve threads. If this session has another tool that can reply to and resolve comments on a Google Doc (for example a Google Drive tool for comments), use it. Otherwise give the user, in your final message, a list they can work through in the document: for each comment, the quoted text it sits on, the reply to paste, and whether to resolve it. Say plainly that you could not post them yourself.

### 5. Verify

Read the document again with `read_doc` and check:

- each Apply edit is in the text, and nothing else changed;
- every story still has its bold label, the "As a ..., I want ..., so that ..." sentence, and an unchanged ID;
- the threads you didn't mean to touch are still anchored (their `commentAnchors` still exist).

If something is off, fix it with one more guarded batch.

### 6. Report

End with a short table, one row per comment: the author, the quoted text, the group, and what you did (the change, or the reply). Then list anything the user still has to do: replies to paste, threads to resolve, or decisions a commenter must make. If a story was added, removed, or renamed, add that the mockup's screens need the same change.

## Dry run

If the user asks what would happen without changing anything ("dry run", "just show me", "what would you do with the comments"), do steps 1 and 2 and the reply texts from step 4, and report them, without calling `update_doc`.
