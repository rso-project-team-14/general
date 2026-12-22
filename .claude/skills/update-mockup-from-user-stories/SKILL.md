---
name: update-mockup-from-user-stories
description: Brings the clickable Mi mockup (mockup/index.html in the ui repository) up to date with the user stories Google Doc. A Haiku subagent finds what changed in the stories, open comments are resolved first with the resolve-user-story-comments skill, and then the changes are built into the mockup's screens. Use it whenever someone asks to update, sync, or refresh the mockup from the user stories, to apply new or changed stories to the mockup, or to check whether the mockup still matches the stories, even if they only say "the stories changed" or "is the mockup up to date?". To only go through comments, without touching the mockup, use resolve-user-story-comments instead.
---

# Update the mockup from the user stories

The user stories live in one Google Doc, and the mockup is built from them. This skill finds what changed in the document since the mockup was last updated, gets the open comments decided, and then changes the screens.

**How a change is detected.** The mockup holds a copy of every story in its `USER_STORIES` list. That copy says which version of the stories the screens were built from, so the difference between it and the document is exactly the work left to do. This only holds if a story's copy is changed together with its screens. A copy updated without its screens hides the change from every later run.

## What you need

- **The Google Docs connector.** Without it, stop and tell the user to connect Google Docs at claude.ai.
- **The document ID**, from the link in the "User stories" section of `docs/stages/stage-1-5-mockup.md` (the part after `/d/`).
- **The `ui` repository**, cloned, with push access if the change is to be pushed. If it is missing from the session, add it.
- **The branch that has the mockup.** Fetch first. Use `main` if it has `mockup/index.html`. Otherwise look for the file on the other remote branches: if one has it, use that one and tell the user, and if several do, ask which one. A stale mockup gives a wrong diff, so use the newest commit of the branch. If uncommitted changes are in the way, ask the user about them.

## Workflow

### 1. Get the differences

Spawn the `user-stories-diff` subagent (`.claude/agents/user-stories-diff.md`), in the foreground, because every later step depends on its answer. It runs on Haiku and keeps the large document out of your context. Do not read the document yourself for this. Give it three things:

```
Document ID: <id>
Script: <absolute path of this skill>/scripts/diff-stories.mjs
Mockup: <absolute path of the ui clone>/mockup/index.html
```

If that agent type is not available in the session, spawn a general-purpose agent with the model `haiku` and the text of the agent file (without its header) as the prompt, followed by the same three lines.

The answer has two parts: the story differences (`ADDED`, `CHANGED`, `REMOVED`, or `NONE`) and the open comments with the last message of each. If it starts with `FAILED`, or doesn't have both parts, fix the cause and run it again. Do not go on with a guess.

### 2. Resolve the open comments

If there are open comments, run the `resolve-user-story-comments` skill and finish it before you touch the mockup. A comment can still change a story, and a screen built from a story under discussion may have to be built twice.

A thread can stay open on purpose, for example because its author should be able to answer. A comment is settled, and does not have to be asked about again, when its last message already states the decision. If all open comments are settled, name them in one line and go on. If the user leaves a comment undecided, ask whether to go on without the story it is about, or to stop.

If anything in the document changed in this step, repeat step 1. The first answer is out of date.

### 3. Stop if there is nothing to do

If the differences are `NONE`, tell the user that the mockup matches the stories, and stop.

### 4. Plan the change

Read the "Scope" section of `docs/stages/stage-1-5-mockup.md`, the section on employee data in `plan.md` 1.9, and `CLAUDE.md` in `ui`. If the mockup's branch goes with a branch of the same name in `general` that isn't merged yet, read the stage document from there, because the mockup follows that version.

In the mockup, read the comment at the top of the file (the flow and the screens of each story), then the blocks of the affected screens. Search for the story ID to find them all: one story can be spread over several screens, and one screen can cover several stories.

Show the user a short list before you edit: each story, what changed in it, and what will change on which screen. Ask only if a change can be built in clearly different ways, or if it contradicts the plan or the stage scope. Everything else you decide yourself, in the way that fits the existing screens.

### 5. Change the mockup

- **CHANGED:** change the screens so that they do what the story now says. If only the wording changed, and not what the user can do, update just the copy.
- **ADDED:** add the screen, or extend an existing one if the story belongs there. A new screen needs its block, its route, a way to reach it, and its line in the flow comment.
- **REMOVED:** take out what only this story needed: the screen or the part of it, its route, the links to it, its sample data, and its ID in every `stories` list. A leftover ID breaks the screen that shows it.

For every story, in the same commit:

- change its entry in `USER_STORIES` to the exact text of the diff, in the order of the document;
- update the `stories` of the routes, the block comments, and the flow comment at the top;
- update the "defaults the stories leave open" in that comment if the story now settles one.

Change only what the stories ask for. Keep the sample data consistent in every company scenario, reuse the shared parts, and keep to the rules of the stage document, such as no dependencies and nothing saved.

### 6. Check

1. Run step 1 again. The differences must be `NONE`.
2. Open the file from the disk (`file://`) in a headless browser and click through every changed screen, and the screens that link to it, in each role and company scenario they appear in, on a phone-sized and a computer-sized window. Every button leads somewhere, and the console shows no error and no network request.
3. Compare each changed screen with its story once more, part by part. The diff only proves that the text was copied, not that the screen does what it says.

### 7. Commit and report

Commit in `ui`, on the branch the session is told to use, started from the branch that has the mockup. Push it as the session's rules allow. Do not open a pull request unless the user asks.

End with a short table: the story, what changed in it, and what changed in the mockup. Then list what the user still has to do, such as comment replies to paste, a plan change to review, or a story that was left out.

## Check only

If the user only wants to know whether the mockup is up to date, do step 1 and report the differences and the open comments. Change nothing.
