# Skill to resolve comments in the user stories document

Date: 2026-12-15_08-25-15

A new agent skill, `.claude/skills/resolve-user-story-comments/SKILL.md`, works through the open comments in the user stories Google Doc of Stage 1.5. It sorts each comment into one group: apply, contradictory, unclear, question or remark, or already done. It applies the clear change requests in one guarded edit, keeping the story format and never changing story IDs. A comment that contradicts the other stories, `plan.md` (product summary, security and privacy, open decisions), the stage scope, or another open comment is answered and the document is left unchanged. The Google Docs connector cannot reply to or resolve comments, so unless another tool can, the skill gives the user the reply text and which threads to resolve. It also has a dry-run mode that changes nothing.

Affected:
- `.claude/skills/resolve-user-story-comments/SKILL.md`: new.
- `docs/stages/stage-1-5-mockup.md`, "User stories": says an agent works through the comments with this skill.
- `plan.md` section 1.4: the layout of `general` lists `.claude/skills/`.
- `CLAUDE.md`: `.claude/skills/` is listed under "What belongs here".

Source: decided in conversation with the user, who asked for a skill that resolves the comments in the user stories document and answers contradictory ones instead of changing the document.
