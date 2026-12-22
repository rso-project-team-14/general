# The mockup UI check runs on Haiku

Date: 2026-12-22_11-00-17

The `mockup-ui-check` subagent now runs on Haiku, like `user-stories-diff`, instead of on the model of the main session. Each round of checking uses a lot of tokens, and the skill repeats the rounds until nothing is left.

Affected:
- `.claude/agents/mockup-ui-check.md`: the model is set.
- `.claude/skills/update-mockup-from-user-stories/SKILL.md`, step 6: names the model, also for the fallback without the agent type.

Source: decided in conversation with the user, who wants the smaller model for the second subagent too.
