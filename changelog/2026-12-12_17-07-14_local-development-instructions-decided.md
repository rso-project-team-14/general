# Local development instructions decided, open decision 16 closed

Date: 2026-12-12 17:07:14 UTC

Closed open decision 16 (instructions for local development) in `plan.md` section 1.12. Setting up the cluster is described in `README.md` in `general`. Each service repository (and `ui`) describes in its own `README.md` how to build its image, load it into the local kind cluster, and install it with its chart. Services can be brought up one at a time, and a team member may use their own script to bring up all of them at once. Item 16 was the last item, so no other items are renumbered.

Affected:
- `plan.md` section 1.5: the intro states the above instead of pointing to the open decision.
- `plan.md` section 1.12: item 16 removed.
- `plan.md` section 1.14, item 5: the commands are no longer marked TBD. The build, load, and install steps are in the repository's `README.md`, and the `CLAUDE.md` links to it.
- `README.md`: the service READMEs are described as covering building, loading, and installing.

Source: decided by the user in a conversation with Claude on 2026-12-12.
