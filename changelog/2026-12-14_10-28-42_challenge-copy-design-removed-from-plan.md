# Design of the challenge copy in participation removed from the plan

Date: 2026-12-14_10-28-42

The plan described how `participation` keeps a read-only copy of the challenges: built from `ChallengePublished` events, bootstrapped through the snapshot endpoint `GET /api/v1/challenges/snapshot` of `challenge`, with a version rule for ordering and duplicates. That is part of the logic between `participation` and `challenge`, not shared infrastructure. It is removed from the plan and will be planned in the stage document of the stage that implements it. Nothing replaces it for now: how `participation` gets the challenge data it needs is not decided.

Removed or changed in `plan.md`:
- Section 1.3: the `challenge` responsibility no longer says that it publishes challenges as events and through the snapshot endpoint. The `participation` responsibility keeps "validation of submissions", without "against its own read-only copy of the challenges". The communication rule about the copy and the snapshot request is removed.
- Section 1.6: `/challenges/snapshot` is removed from the utility endpoints in "Endpoint naming", and the challenge bootstrap of `participation` is removed from `GET /health/started`.
- Section 1.7: the `ChallengePublished` event (catalog row and paragraph) and the whole subsection "Read-only copy of the challenges in `participation`" are removed.
- Section 1.8: the rule about read-only copies of another service's data (built from events and a snapshot, stored in normal columns of `participation_db`) is removed.
- Section 1.12: items 10 (stale copy), 11 (shape of the contract and new challenge types), and 12 (replication details) are removed, because they were open questions about this design. The old items 13, 14, and 15 are now 10, 11, and 12, and the references to them in sections 1.4 and 1.6 are updated.

Follow-up in the other repositories: the `CLAUDE.md` of `participation-service` (on `main` and `vh/chore-add-k8s-files`) says that `api/challenge.md` is a dependency because `participation` consumes `ChallengePublished` and calls the snapshot endpoint. That reason no longer holds.

Source: decided in conversation with the user, who wants the copy and the logic between `participation` and `challenge` out of the plan, to be planned in a stage document when it is implemented.
