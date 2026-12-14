# Local cluster scripts run from any path

Date: 2026-12-14 08:36:02 UTC

The scripts for the local cluster find their files relative to their own location, so they can be run from any working directory, not only from the directory that holds them.

Affected:
- `kind/bootstrap.sh`: `cluster.yaml` and `gateway.yaml` are referenced through the script's own directory.
- `plan.md` section 1.5, "Scripts": the rule above.

Source: requested by the user in a conversation with Claude on 2026-12-14. The same change is made to the scripts in `rso-project-team-14/ui`.
