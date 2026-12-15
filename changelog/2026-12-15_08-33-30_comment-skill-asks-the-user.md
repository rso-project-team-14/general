# The comment skill asks the user about every comment

Date: 2026-12-15_08-33-30

The `resolve-user-story-comments` skill no longer decides on its own. It sorts the open comments into three categories, applicable, contradictory, and unclear, shows a short summary, and asks the user about each comment with ready-made answers they pick with a click: apply or not for an applicable comment (or all at once when there are many), change `plan.md` or keep the plan (and a middle way when there is one) for a contradictory comment, and two or three concrete readings for an unclear one. Comments that ask for nothing are only listed with a suggested reply. The document changes only as the user answered. When the user chooses to change the plan, the skill changes `plan.md` first, on a branch, with a changelog entry and the hash script, before it edits the story.

Affected:
- `.claude/skills/resolve-user-story-comments/SKILL.md`: the categories, a new step that asks the user, a new step that changes the plan, and the replies and the report follow the user's answers.
- `docs/stages/stage-1-5-mockup.md`, "User stories": describes the new flow.

Source: decided in conversation with the user, who wants the skill to prompt them for every comment by category, ask whether `plan.md` should change for a contradictory comment, ask for clarification of an unclear one, and make answering easy.
