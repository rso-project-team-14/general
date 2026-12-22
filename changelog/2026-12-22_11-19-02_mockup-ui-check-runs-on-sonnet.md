# The mockup UI check runs on Sonnet

Date: 2026-12-22_11-19-02

The `mockup-ui-check` subagent runs on Sonnet instead of Haiku. In a trial on a mockup version with six known problems, Haiku found none and answered that there were no discrepancies, which would end the checking rounds too early. `user-stories-diff` stays on Haiku, because a script does its comparison.

Affected:
- `.claude/agents/mockup-ui-check.md`: the model.
- `.claude/skills/update-mockup-from-user-stories/SKILL.md`, step 6: names the model, also for the fallback without the agent type.

Source: decided in conversation with the user, after the trial.
