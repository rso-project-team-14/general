# Shared Kubernetes files in general, service charts in the service repositories

Date: 2026-12-09 22:21:42 UTC

Decided where the Kubernetes and Helm files live. Files shared by the whole system live in `general` under `charts/`: the umbrella chart and the resources no single service owns (Gateway API `GatewayClass` and `Gateway`, the Envoy Gateway configuration including the local NodePort setup, the namespace), next to the local cluster definition in `kind/`. Each service repository (and `frontend`) holds the chart of its own service: Deployment, Service, ConfigMap, its `HTTPRoute`, and its values per environment. The `HTTPRoute` attaches to the shared `Gateway`. The umbrella chart uses the service charts as dependencies, so each service repository publishes its chart as a versioned package, following the container registry decision.

Affected: `plan.md` section 1.4 (`general` row and the note below the table), section 1.5 (usage bullet), and section 1.10 (new bullet "Where the Kubernetes files live"). Open decision 13 in section 1.12 (where the Helm charts live) is resolved and removed. Items 14 to 17 are renumbered to 13 to 16, and the references to them in sections 1.4, 1.5, and 1.6 are updated. `CLAUDE.md`: `charts/` added to what belongs here, and only the chart of a single service is listed as not belonging here.

Source: decided by the user in a conversation with Claude on 2026-12-09.
