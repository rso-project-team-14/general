# Repositories surface changes in general to the user

Date: 2026-12-14_09-21-52

The dependency check in every repository's `CLAUDE.md` now runs at the start of every session and again before any change in the repository, not only before a feature is implemented. When a file in `general` changed, the agent no longer applies the changes on its own. It reads the file, compares it with the repository, and tells the user first which file changed and which changes concern the repository. Then it asks whether to implement them now or later. The recorded hash is updated only once the changes are implemented, or when nothing in the file concerns the repository. If the user chooses later, the hash stays as it was, so the same changes are surfaced again in the next session. The table column is renamed from "Last read hash" to "Implemented hash", because it now records the version the repository implements, not the last version that was read.

Affected:
- `plan.md` section 1.14, item 3: the hash in the table is the hash of the implemented version, and the item summarizes when the check runs and that the user decides.
- `plan.md` section 1.14, the suggested text for the dependencies: the column is renamed, the check runs at session start and before every change, and steps 3 to 5 replace the old step 3 (compare with the repository, surface the changes and ask, then update the hash only when implemented).

Follow-up in the other repositories: the `CLAUDE.md` files of `company-service`, `challenge-service`, `participation-service`, `impact-service`, and `ui` still have the old text with "Last read hash" and "Before implementing a feature". They need the new suggested text from section 1.14.

Source: decided in conversation with the user, who wants every repository's agent to check `plan.md` when a session starts and before changes, and to show the user what changed and ask whether to implement it now or later, instead of implementing it silently.
