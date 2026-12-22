# Skill to update the mockup from the user stories

Date: 2026-12-22_09-52-43

A new agent skill, `update-mockup-from-user-stories`, brings the clickable mockup in `ui` up to date with the user stories Google Doc. It works in three steps:

1. The new subagent `user-stories-diff`, which runs on Haiku, returns only the differences between the document and the mockup, and the open comments. It uses a script for the comparison, so the result is exact. The mockup's own copy of the stories (`USER_STORIES`) is what the document is compared with, so no separate snapshot is kept.
2. If there are open comments, the `resolve-user-story-comments` skill runs first, and the differences are read again if the document changed.
3. The differences are built into the screens, and a story's copy in the mockup is changed in the same commit as its screens.

Affected:
- `.claude/skills/update-mockup-from-user-stories/`: new, with `SKILL.md` and `scripts/diff-stories.mjs`.
- `.claude/agents/user-stories-diff.md`: new.
- `CLAUDE.md`, "What belongs here": names the new skill and the directory of subagents.

Source: decided in conversation with the user, who wants a skill that finds the changes in the user stories with a Haiku subagent, resolves the open comments first, and then implements the changes in the mockup.
