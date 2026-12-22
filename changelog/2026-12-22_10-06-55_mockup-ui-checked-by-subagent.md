# The mockup's UI is checked by a subagent, in rounds

Date: 2026-12-22_10-06-55

After the `update-mockup-from-user-stories` skill has changed the mockup, it no longer checks its own work alone. A new subagent, `mockup-ui-check`, clicks through the screens in a headless browser as a user would, compares them with the text of the stories and the rules of the stage document, and returns only the discrepancies. The skill fixes the real ones and starts a new subagent, until a round finds nothing. A discrepancy that is still there after three rounds is shown to the user, and one that comes from an unclear story is asked about.

Affected:
- `.claude/agents/mockup-ui-check.md`: new.
- `.claude/skills/update-mockup-from-user-stories/SKILL.md`: step 6 is now this loop, and the report says what the rounds found.
- `CLAUDE.md`, "What belongs here": names the new subagent.

Source: decided in conversation with the user, who wants a subagent to check through the UI and the discrepancies to be worked through in iterations.
