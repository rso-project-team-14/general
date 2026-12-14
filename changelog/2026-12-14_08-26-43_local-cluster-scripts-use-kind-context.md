# Local cluster scripts use bash strict mode and the kind-mi context

Date: 2026-12-14 08:26:43 UTC

The scripts for the local cluster are bash scripts that stop at the first error, and every `kubectl` command in them names the `kind-mi` context, so they never act on another cluster that happens to be the current context. The frontend's Service exposes 8080 and targets nginx on 80.

Affected:
- `kind/bootstrap.sh`: `#!/usr/bin/env bash` shebang, `set -euo pipefail`, and `--context kind-mi` on both `kubectl` commands.
- `plan.md` section 1.5: new "Scripts" item with the rule above.
- `plan.md` section 1.6, Ports: the frontend's Service exposes 8080 and targets port 80.

Source: the open pull request `vh/chore-improve-deployment-files` in `rso-project-team-14/ui` (commits "improved deployment" and "improved bash scripts"), which made the same changes to `build-image.sh`, `bootstrap.sh`, `deployment/kind/apply.sh`, and `deployment/kind/service.yaml`.
