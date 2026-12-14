# Frontend runtime config, nginx port, and local manifests before charts

Date: 2026-12-14 08:17:59 UTC

Brought into the plan what the first implementation of the `ui` repository established.

Affected:
- `plan.md` section 1.6, Ports: the frontend's nginx listens on 80 inside its container, not on 8080.
- `plan.md` section 1.10, ConfigMaps: the frontend reads its environment-specific settings at runtime from `/config.json`, mounted from its ConfigMap, so the same frontend image runs in every environment. The file is public to every browser and never holds secrets.
- `plan.md` section 1.10, files in each service repository: until a repository's Helm chart exists, it keeps plain manifests for the local cluster in `deployment/kind/`, like the shared `kind/gateway.yaml`.
- `plan.md` section 1.14: the frontend's repository specifics are the Node version, the package manager, and the build and test tooling, no longer "the package manager once it is decided".

Source: the open pull request `vh/chore-improve-deployment-files` in `rso-project-team-14/ui` and the commit before it, `97920da` ("feat: Initialize the UI for stage 1") (`config/`, `nginx.conf`, `Dockerfile`, `deployment/kind/`, `CLAUDE.md`).
