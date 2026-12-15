# UI and APIs share localhost:8080 in local development

Date: 2026-12-14_09-07-21

In the local kind cluster, the UI and the APIs are both reached through the gateway on `http://localhost:8080`: the UI at `/` and the APIs at `/api/<service>/`. The UI calls the APIs on its own origin, and no other host port is used locally. The earlier port-forward to `localhost:8888` is gone, and the plan no longer leaves room for a separate API port.

Affected: `plan.md` section 1.5, a new paragraph under the "Ports" table. No other section needed a change: the table in 1.5 already gives `http://localhost:8080` as the host address, and 1.6 already says the frontend's Service exposes 8080 and targets nginx on 80.

Source: decided in conversation with the user (the UI no longer listens on 8888 locally, but on 8080). The `ui` repository still has `"apiPort": 8888` in `config/kind.json` (on `main` and on `vh/chore-improve-deployment-files`), which has to be changed there to `0` (same origin).
