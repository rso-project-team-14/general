# Mi: Project Plan

<!-- sha256: e6e094630ee876fdeaab6304fc71e0d243fd7ff5fdf70aa10fc7502da5f7599d -->

This plan is a living document. Part 1 is the infrastructure shared by every microservice. Part 2 is the service internals and the delivery stages. Each fact is written in one section only, and the other sections link to it.

---

## Part 1: Shared infrastructure

### 1.1 Product summary

Mi is a cloud-native prototype that connects companies, their employees, and charity organizations. A company creates a charity challenge (for example, a short survey) with a goal and a budget. Employees complete challenges in the web UI. Successful completions advance the shared progress and can trigger a donation to a selected organization. Users see their own challenges and impact. Companies see who their members are and the aggregated results. What an individual employee did stays anonymous unless that employee chooses to show it (see 1.9).

### 1.2 Technology stack

| Area | Choice |
|---|---|
| Frontend | React + TypeScript, responsive SPA, served by nginx |
| Backend | Go, REST APIs, one binary per microservice |
| Data | One logical database per service: MongoDB for `challenge`, because challenges have varied, unpredictable shapes that suit a document model better than fixed tables, and PostgreSQL for the other three (see 1.8) |
| Async messaging | RabbitMQ for business events (see 1.7) |
| Containers | Docker images per service and for the frontend |
| Orchestration | Kubernetes on Azure Kubernetes Service (AKS) |
| Deployment | Helm charts (see 1.10) |
| CI/CD | GitHub Actions (see 1.11) |
| API contracts | Planned contracts first, then OpenAPI 3 (see 1.4) |

### 1.3 Services at a glance

| Service | Short name | Repository | Owns database | Responsibility |
|---|---|---|---|---|
| Company & Membership | `company-membership` | `company-service` | `company_db` | Companies, memberships, invite codes, user roles within a company |
| Challenge | `challenge` | `challenge-service` | `challenge_db` | Challenge templates and challenges, questions, business rules (validity, goal, budget, amount per success), group progress, donation trigger decision |
| Participation | `participation` | `participation-service` | `participation_db` | Starting and completing challenges, survey answers, **validation of submissions**, limits on repeated completions |
| Donation & Impact | `donation-impact` | `impact-service` | `impact_db` | Charity organizations, donation ledger, personal and aggregated impact |

The frontend is a separate deployable in the repository `ui`. It has no database.

A service that needs data from another service calls its REST API or subscribes to its events. It never reads or writes another service's database.
- Synchronous calls: REST over HTTPS, JSON, through the gateway (see 1.10).
- Asynchronous calls: RabbitMQ events (see 1.7).

### 1.4 Repositories

There is no monorepo. Every microservice has its own repository (see 1.3).
- `ui` holds the React frontend and the clickable mockup (`mockup/index.html`).
- `general` holds the documentation, the project-wide issues, and the Kubernetes files shared by the whole system (see 1.10). It holds no implementation code (see `CLAUDE.md`).

**Source of truth for API contracts**
- Before implementation, the planned contract lives in `general` (`api/`). It is a contract document, not an OpenAPI spec.
- After implementation, the truth is the service repository: its code and its OpenAPI 3 spec, which is kept in sync with the implementation. The contract in `general` is the plan the service was built from.

Layout of `general`:

```
general/
├── CLAUDE.md                       # rules for working in this repo
├── .claude/skills/                 # skills for agents working on the planning documents
├── changelog/                      # one file per change, a historical record for people
├── scripts/
│   └── doc-hash.sh                 # recalculates and checks the content hash on line 3 of every document
├── plan.md                         # this file
├── README.md                       # how to set up the local cluster
├── kind/                           # the local kind cluster (see 1.5)
│   ├── cluster.yaml                # shared definition of the cluster
│   ├── gateway.yaml                # shared gateway of the local cluster
│   └── bootstrap.sh                # sets up the cluster
├── charts/                         # shared Helm charts (see 1.10, not created yet)
├── docs/
│   └── stages/                     # one document per delivery stage (see 2.3)
└── api/                            # planned API contracts, one document per service, named by its short name
```

**Structure of a Go service**

Every Go service has the same internal structure, split into directories by responsibility. This keeps the services easy to review and to compare. A service creates only the parts that its current stage needs (see its stage document, 2.3). Later parts and endpoints are added next to the existing ones, without reorganizing anything.

```
<service-repository>/
├── cmd/<service>/main.go      # starts the program, wiring only
├── migrations/                # versioned database migrations
└── internal/
    ├── config/                # reads the configuration from environment variables
    ├── domain/                # the logic of the service
    ├── http/                  # everything about incoming HTTP connections
    ├── client/                # outgoing calls to other services or to outside
    └── store/                 # the database connection and the queries
```

- `cmd/<service>/main.go` reads the configuration, creates the store and the clients and passes them to the logic, passes the logic to the HTTP side, and starts the HTTP server. It contains no logic.
- `internal/domain` is the logic. It knows nothing about HTTP. It reaches the store and the clients only through interfaces that it defines itself, which list what the logic needs (for example "save this", "load that", "is the database reachable"). A test can therefore replace the store and the clients with mocks.
- `internal/http` is the HTTP side: the router, the handlers, the middleware, and the endpoints. A handler only translates between HTTP and the logic. It holds no rules.
- `internal/store` is the database side. It implements the interface from `domain`, and applies the migrations when the service starts.
- `internal/client` only makes outgoing calls: it builds the request, sets timeouts, passes the `X-Request-ID` header on, and turns the response into the logic's own types and errors. It implements an interface from `domain` and holds no rules. With several targets it gets one subdirectory per target, such as `client/challenge/`.
- `internal/config` reads and validates the configuration (see 1.6) and hands it to the other parts.
- Dependencies point one way: `http` calls `domain`, and `domain` calls the store and the clients through its interfaces. `store`, `client`, and `domain` know nothing about `http`, and `domain` does not import the `store` or `client` packages. A handler never uses the store or a client directly, so even the readiness check goes through the logic.
- All Go code except `main.go` is under `internal/`, so other modules cannot import it. A package at the repository root would be added only to publish something to other modules on purpose (see 1.12 item 7).
- Later needs get their own directories. For example, RabbitMQ messaging follows the same pattern as the store and the clients.
- Adding an endpoint means adding the logic to `domain` and a handler and a route to `http`. `main.go` and the other directories stay as they are.

**Makefile of a Go service**

Every Go service repository has a `Makefile` in its root, so that building, testing, and linting are the same command in every service. People, agents, and the pipeline always run the unit tests through `make test` and linting through `make lint`. For now it has three targets and nothing more. Others (for example running the service) are added only when they are decided.

| Target | What it does |
|---|---|
| `make build` | Compiles the service into the binary `bin/<service>`. The `bin/` directory is not committed. |
| `make test` | Runs the unit tests of the whole module and shows the result of each package on its own line: green if it passed, red if it failed (including a failing test or a package that does not compile). It ends with a summary line, green if every test passed and red if anything failed, and it fails if any test failed. |
| `make lint` | Runs `go vet` on the whole module and checks that every Go file is formatted with `gofmt`. It fails if `go vet` reports a problem or a file is not formatted, and lists those files. It never reformats files: formatting is fixed with `gofmt -w .` (or the editor). |

Linting and the coloured output use only the tools that come with Go and standard shell tools (`bash` and `awk`), so nothing has to be installed. The colours are plain ANSI codes, which terminals and the GitHub Actions log both show. The Makefile does not build Docker images and does not deploy.

The reference `Makefile`, the same in every Go service apart from the service name:

```makefile
SERVICE := <service>

SHELL := bash
.SHELLFLAGS := -o pipefail -c

GREEN := \033[32m
RED   := \033[31m
RESET := \033[0m

.PHONY: build test lint

build:
	go build -o bin/$(SERVICE) ./cmd/$(SERVICE)

test:
	@if go test ./... 2>&1 | awk '/^ok/ {print "$(GREEN)" $$0 "$(RESET)"; next} /^FAIL|--- FAIL|^panic:/ {print "$(RED)" $$0 "$(RESET)"; next} {print}'; \
	then printf '$(GREEN)PASS: all tests passed$(RESET)\n'; \
	else printf '$(RED)FAIL: some tests failed$(RESET)\n'; exit 1; fi

lint:
	go vet ./...
	@unformatted=$$(gofmt -l .); if [ -n "$$unformatted" ]; then echo "Not formatted with gofmt:"; echo "$$unformatted"; exit 1; fi
```

The frontend is not a Go project, so neither this structure nor this Makefile applies to it. It has its own layout.

### 1.5 Local development environment

The local environment is a Kubernetes cluster created with [kind](https://kind.sigs.k8s.io/) (Kubernetes in Docker), so local runs use the same Kubernetes resources and Helm charts as AKS instead of a separate docker-compose stack. The setup steps are in `README.md` in `general`. Each service repository (and `ui`) describes in its own `README.md` how to build its image, load it into the cluster, and install it with its chart. Services can be brought up one at a time, and a team member may use their own script to bring up all of them at once.

- **One shared definition.** The cluster is defined once, in `kind/cluster.yaml` in `general`, because it is shared infrastructure, so every team member and every repository gets the same cluster. A service repository does not keep its own cluster definition.
- **Reproducible.** The node image is pinned by version and digest. Everyone uses the same cluster name, `mi`. A change to the cluster definition is a change to this plan and gets a changelog entry.
- **Shape.** One control-plane node and one worker node, so workloads, including the Envoy proxy, are scheduled on the worker as in AKS while the cluster still fits on a laptop.
- **Kubernetes version.** The node image is the default of kind v0.33.0 (Kubernetes 1.37). Once the AKS version is chosen, the node image is pinned to the same minor version.
- **Entry point.** The gateway is the same as in AKS (see 1.10). Locally its Envoy Service is a NodePort Service with fixed NodePorts, which the cluster maps to `localhost` on the worker node. The ports are bound only on `127.0.0.1`, so the cluster is not reachable from the network. No `kubectl port-forward` is needed.
- **Ports.** This table is the only place where the local ports are decided. The files repeat them only because they need them, and they must match it:

  | Traffic | Gateway listener and Envoy Service port | NodePort | Host address | Set in |
  |---|---|---|---|---|
  | HTTP | 8080 | 30080 | `http://localhost:8080` | listener and NodePort in `kind/gateway.yaml`, host mapping in `kind/cluster.yaml` |
  | HTTPS | 8443 | 30443 | `https://localhost:8443` | reserved: mapped in `kind/cluster.yaml`, the listener is added when the local cluster gets TLS |

  The services' own ports (see 1.6) are not in this table, because the services are reached only through the gateway. The UI (`/`) and the APIs (`/api/<service>/`) share the one address, so the UI calls the APIs on its own origin, and no other host port is used locally.
- **Setup.** `kind/bootstrap.sh` creates the cluster, installs Envoy Gateway, and applies `kind/gateway.yaml`, which holds the `GatewayClass`, `Gateway`, and `EnvoyProxy` configuration of the local cluster. Envoy Gateway is pinned to one version (v1.10.1), so everyone runs the same one. The services are installed afterwards.
- **Scripts.** The scripts for the local cluster, in `general` and in the service repositories, are bash scripts with a `#!/usr/bin/env bash` shebang and `set -euo pipefail`, so they stop at the first error. They find their files relative to their own location, not the current directory, so they can be run from any path. Every `kubectl` command in them names the context of the local cluster (`--context kind-mi`), so a script never acts on another cluster, such as AKS, that happens to be the current context.
- **Databases and RabbitMQ.** They run inside the local cluster (see 1.10). A local cluster never connects to the databases or the RabbitMQ of `staging` or `production`. Each team member's cluster has its own, so the data and messages are local test data only and are lost when the cluster is deleted.

### 1.6 Runtime conventions (apply to every service)

- **Ports:** HTTP on 8080 inside the container. Ports are set through the Kubernetes Service, not hard-coded elsewhere. The frontend is the exception: its nginx listens on 80 inside its container, and its Service still exposes 8080 and targets port 80.
- **Base path and API versioning:** inside a service, REST endpoints live under `/api/v1/...`, so every service has the same paths, for example `/api/v1/ping`. From outside, the path is `/api/<service>/v1/...` (see 1.10).
  - The major API version is part of the URL (`v1`, `v2`, ...).
  - A breaking change needs a new major version. Backward-compatible changes stay in the current version.
  - Each service versions its API on its own, without changing the version of the others.
  - An older version stays available until all of its consumers have moved to the new one.
  - The health endpoints are not versioned.
- **Endpoint naming:** every service names its endpoints the same way. The paths below are the part after `/api/v1`.
  - Paths name resources with nouns, never verbs. The HTTP method is the verb: `GET /challenges`, not `/getChallenges`.
  - A collection, meaning a resource that can exist many times and has an ID, has a plural name, also when one item is read from it: `/challenges` and `/challenges/{id}`, never `/challenge/{id}`.
  - A singleton, meaning a resource that exists exactly once for its parent and has no ID, has a singular name: `/challenges/{id}/progress`, `/companies/{id}/impact`. It is returned as a single object, and usually has only `GET` and `PATCH`, because it exists together with its parent.
  - Path segments are lowercase kebab-case: `/invite-codes`, not `/inviteCodes` or `/invite_codes`. There is no trailing slash and no file extension.
  - The ID of a resource is a path segment: `/challenges/{id}`, not `/challenges?id=...`.
  - Filtering, sorting, and paging use query parameters, never path segments: `/challenges?companyId=...&status=active&limit=20`. Their names are camelCase, the same as the JSON fields.
  - Nesting is at most one level deep, and only for a resource that belongs to its parent in the same service: `/companies/{id}/invite-codes` in `company-membership`. A resource owned by another service is never nested under this service's paths, because a service does not serve another service's data. It is reached through the owning service, filtered by the parent's ID: the participations of a challenge are `GET /api/participation/v1/participations?challengeId=...`, not `/challenges/{id}/participations` in `challenge`.
  - The current user is `me`: `/users/me/impact`.
  - Methods: `GET` reads, `POST` on a collection creates (`201` with a `Location` header), `PATCH` changes some fields, `PUT` replaces the whole resource and is used only when that is really meant, and `DELETE` removes.
  - An action that is more than editing fields, such as closing a challenge or revoking an invite code, is `POST /{collection}/{id}/{verb}`, with the verb in lowercase kebab-case: `POST /challenges/{id}/close`, `POST /invite-codes/{id}/revoke`. A change of state is always such an action, even if it only changes a status field. A plain edit of fields stays `PATCH /{collection}/{id}`.
  - Utility endpoints that are not resources are named for what they do and are the only exceptions to these rules: `/ping` and the health endpoints.
- **Health:** three endpoints, one for each Kubernetes probe type.
  - `GET /health/started` (startup probe): the service finished starting (configuration loaded, migrations applied, connections made). Until it succeeds, Kubernetes does not run the other two probes.
  - `GET /health/ready` (readiness probe): the service can handle requests now (its database and RabbitMQ are reachable). If it fails, the pod gets no traffic but is not restarted.
  - `GET /health/live` (liveness probe): the process is alive and not stuck. It checks no dependencies. If it fails, the container is restarted.
- **Configuration:** the services follow the Twelve-Factor App approach: everything that differs between environments comes from environment variables.
  - Variables (per service): `PORT`, `DATABASE_URL`, `RABBITMQ_URL`, `LOG_LEVEL`, `SERVICE_NAME`. `DATABASE_URL` is a PostgreSQL connection string, except in `challenge`, where it is a MongoDB connection string.
  - `internal/config` reads the variables into a typed `Config` struct and validates it at startup. If a required value is missing or invalid, the service fails fast: it logs the error and exits. A value is required only if the service uses it at its current stage, so a service that does not connect to RabbitMQ yet does not need `RABBITMQ_URL`.
  - For local development the variables come from the environment or from an optional `.env` file. Only a `.env.example` with placeholder values is committed, never a `.env`.
  - In Kubernetes the variables come from ConfigMaps and Secrets (see 1.10).
  - No configuration server, Azure App Configuration, or separately managed etcd instance is used at this stage.
- **Logging:** structured JSON logs to stdout, written with Go's standard `log/slog` library, wherever the logs are collected (see 1.12 item 8).
  - The log level is set with `LOG_LEVEL`.
  - Log lines use the same field names in every service, where they apply: `time`, `level`, `service`, `msg` (the message, the default name in `log/slog`), `request_id`, `method`, `path`, `status`, `duration_ms`.
  - Each request has an `X-Request-ID` header. It is generated at the edge if missing, returned in responses, passed on in calls to other services, and included in every request-related log line as `request_id`.
  - Credentials, tokens, and sensitive user data are never logged.
- **Response bodies:** every service shapes its JSON responses the same way.
  - The HTTP status code carries the result (for example 200, 201, 204 with no body, 400, 404, 409, 422). The body never repeats it, so there is no `success` or `status` field.
  - A single resource is returned as the object itself, with no envelope, for example `{"id": "...", "title": "..."}`.
  - A list is always returned in the same wrapper, never as a bare top-level array: `{"items": [...], "nextCursor": "..."}`.
  - A list that belongs to one resource and can grow (for example the invite codes of a company) is not embedded in that resource, so a single resource never needs paging. It has its own endpoint, nested or filtered as described in "Endpoint naming".
  - Field names are camelCase, also in the event payloads (see 1.7).
  - Every field is always present. A field with no value is `null`, never left out.
  - A monetary amount is an object with the amount in cents and the currency, for example `{"amount": 1500, "currency": "EUR"}` (see 1.8).
- **Pagination:** every list endpoint is paginated from the start, even if the list is expected to stay small, so that clients never assume they got the whole list.
  - Cursor-based: the request takes `?limit=<n>&cursor=<cursor>`. The cursor is an opaque string: the client only passes back the `nextCursor` it received, and never builds or reads one.
  - `limit` defaults to 20 and is at most 100. A larger value is lowered to 100, not rejected.
  - `nextCursor` is `null` on the last page.
  - Every list has a fixed order that ends with a unique field (for example `createdAt`, then `id`), so pages never skip or repeat an item.
  - No total count by default. An endpoint that needs one adds a `total` field to its wrapper.
- **Errors:** RFC 9457 `application/problem+json` (the successor of RFC 7807, with the same format) for all 4xx and 5xx responses. A validation error lists the invalid fields in an extra `errors` field, an array of `{"field": "...", "message": "..."}`.
- **Timestamps:** UTC, ISO 8601 with `Z`.
- **IDs:** UUID v4 for all entities.
- **Graceful shutdown:** on SIGTERM the service stops accepting requests, finishes in-flight work, closes its RabbitMQ consumer, then exits.

### 1.7 Messaging contract

> **Not finished.** This plan for RabbitMQ is a first draft and will surely be reworked. Treat the exchange, the delivery rules, and the envelope below as provisional.

This section holds only the rules shared by every event. Which events exist, who publishes and consumes them, their routing keys, and their payloads are part of the business flow, and are planned in the stage document of the stage that implements them.

- **Exchange:** one topic exchange `mi.events`, durable.
- **Queues:** one durable queue per consuming service, bound to the routing keys it needs.
- **Failures:** each queue has a dead-letter exchange `mi.events.dlx`. Messages that fail after 3 retries go there and are logged.
- **Delivery and idempotency:** delivery is at-least-once, so every consumer must be idempotent. It keeps a `processed_events(event_id PRIMARY KEY, processed_at)` table in its own database (in MongoDB, a `processed_events` collection with `event_id` as `_id`). The event is applied and recorded in the same transaction.

Event envelope (JSON, every event):

```json
{
  "eventId": "uuid-v4",
  "type": "<EventName>",
  "version": 1,
  "occurredAt": "2026-11-09T12:00:00Z",
  "producer": "<service>",
  "payload": { }
}
```

Payloads are versioned through the `version` field. A breaking change means a new version number, and the old version stays supported until all consumers have moved on.

### 1.8 Data ownership and schema rules

- The three PostgreSQL databases live in one PostgreSQL instance, and `challenge_db` lives in a separate MongoDB instance, in every environment. Where the instances run is in 1.10. Each service has its own credentials with access to its own database only.
- PostgreSQL schema changes go through versioned migration files in each service's `migrations/` folder, applied at startup.
- MongoDB (`challenge_db`) has no fixed table schema, so challenge-specific content (for example survey questions) can vary per challenge. Fields every challenge must have (type, validity period, goal, budget, amount per success) are enforced by a MongoDB JSON Schema validator on the `challenges` collection. Indexes are created at startup.
- **No coupling between databases.** Services share no tables and no schema, and how `challenge` stores a challenge internally is private to it. What one service sends to another is defined by a **fixed contract** in `api/` (endpoint shapes and event payloads). A consumer receives only the data it needs and keeps it in its own tables, shaped for its own use.
- No foreign keys across databases. A reference to another service's entity is a plain UUID.
- Monetary amounts are stored as integers in cents, with an ISO 4217 currency code.

### 1.9 Security and privacy

- Authentication and authorization model: **open decision** (see 1.12 item 1).
- **Employee data.** The data about an employee is handled by these rules:
  - **Membership data** is the employee's name, work email, and department. The corporate admin uses it to manage the company's members. The legal basis is the company's legitimate interest in running its own program, not consent. Employees are told about it in a privacy notice when they join.
  - **Participation data** is what an employee completed, contributed, and answered. It is anonymous by default: the corporate admin and other employees see counts and sums only. An employee can choose to show their own results to the corporate admin, to other employees, or to both. They can change the choice at any time. The choice is voluntary: not showing results has no consequence, and participation data is never used to evaluate employees, for example for performance, bonuses, or promotion.
  - **Minimum set size.** A count, sum, leaderboard, or list of feedback or answers about a set of employees (a department, a challenge, or a filtered view) is shown only if the set has at least 5 employees, so that no one can be identified from small numbers. The set counts every employee it covers, such as all members of a department or all employees a challenge is for, not only those who took part.
  - **Removed employees.** When an employee is removed from a company, their personal data is anonymized: their name, work email, and department are deleted, and their completions, answers, and contributions are no longer linked to them. These stay in the company's counts, sums, and donations, so the totals do not change.
  - Employee IDs are never shown. The Donation & Impact service enforces these rules in its read API. Which service records an employee's choice is decided when the business logic is planned.
- Invite codes are random, single-company, expire, and have a use limit.
- Secrets (database passwords, RabbitMQ credentials) live in Kubernetes Secrets, never in Helm values or in Git (for `production` see also 1.12 item 9).
- The frontend and backend only talk over HTTPS in AKS. TLS terminates at the gateway.

### 1.10 Kubernetes and Helm layout

- One Deployment and one Service per microservice and one for the frontend.
- One Helm chart per service, plus an umbrella chart that deploys all of them together.
- **Where the Kubernetes files live.** Files shared by the whole system live in `general`. Files that belong to one service live in that service's repository, next to its code.
  - **In `general`:** the local cluster definition (`kind/`, see 1.5), and in `charts/` the umbrella chart and the resources that no single service owns: the Gateway API `GatewayClass` and `Gateway`, the Envoy Gateway configuration (including the NodePort setup of the local cluster), the namespace, and the in-cluster PostgreSQL, MongoDB, and RabbitMQ of the local cluster.
  - **In each service repository (and in `ui`):** the chart of that service: its Deployment, Service, ConfigMap, the `HTTPRoute` for its own path, and its values per environment (local, `staging`, `production`). The `HTTPRoute` attaches to the shared `Gateway`, so a service never defines its own gateway.
  - **Until a chart exists,** plain manifests are used in its place for the local cluster: `kind/gateway.yaml` until the shared chart is created, and `deployment/kind/` in each service repository (and in `ui`), with its Deployment, Service, and `HTTPRoute`, until the chart of that repository is created.
  - The umbrella chart uses the service charts as dependencies, so each service repository publishes its chart as a versioned package. Where they are published follows the container registry decision (see 1.12 item 11).
- Resources per container: small requests and limits, enough to fit a student-sized AKS node pool.
- Startup, readiness, and liveness probes use the health endpoints from 1.6.
- **Configuration.** Configuration is in ConfigMaps and credentials are in Secrets, both referenced from the Deployment. Values that differ per environment are kept in the Helm values of each environment.
  - The image carries no environment-specific values, so the same image runs in every environment.
  - The frontend reads its environment-specific settings at runtime from `/config.json`, which its ConfigMap mounts into the nginx container. Nothing environment-specific is built into the frontend bundle, and everything in `config.json` is visible to every browser, so it never holds secrets.
  - Changes to environment-based configuration must trigger a rolling update of the affected Deployment so that the pods receive the new values.
- **Gateway API with Envoy, not an Ingress.** The nginx Ingress controller is not used, because it is no longer supported. The cluster entry point is a Kubernetes Gateway API `Gateway`, with Envoy as the implementation behind it. `HTTPRoute` resources route `/` to the frontend and `/api/<service>/` to the matching service, where `<service>` is the short name from 1.3. The gateway removes the service name from the path before it reaches the service, so `/api/challenge/v1/ping` arrives at the `challenge` service as `/api/v1/ping`, and the services never see the service name in the path. The frontend container still serves its static files with its own nginx, which is unrelated to the Ingress controller.
- **Databases and RabbitMQ.** A service gets its connection strings (`DATABASE_URL`, `RABBITMQ_URL`) and credentials from a Kubernetes Secret in every environment, so the service and its chart are the same wherever these run. In the local cluster, they are deployed by the shared chart in `general`, switched on by a Helm condition in the local values. The values of the other environments set the same condition:

  | | Local cluster | `staging` and `production` |
  |---|---|---|
  | PostgreSQL and MongoDB | in the cluster, condition on | managed services, not run in the cluster, so no chart deploys them there, condition off. The products are open (see 1.12 item 2) |
  | RabbitMQ | in the cluster, condition on | open (see 1.12 item 10), the condition follows from the decision |

### 1.11 CI/CD

GitHub Actions builds, tests, and deploys the system. Deployments target two **GitHub Environments**, `staging` and `production`. Each holds its own secrets, variables, and optional protection rules (such as required reviewers), so the same workflow deploys to either one. `staging` lets the microservices be tested together in a realistic setting before release.

GitHub Actions workflows:
1. **On pull request:** lint (`make lint`), unit tests (`make test`), OpenAPI validation, Docker build (no push). Once these workflows exist, they are required checks for merging.
2. **On merge to main:** build and tag images, push to the container registry, and deploy to `staging` automatically with `helm upgrade --install`.
3. **Promotion to production:** the same image tags that passed in `staging` are deployed to `production`. Promotion is a separate, manual step: it never happens automatically after a deploy to `staging`.
4. **Manual:** deploy a chosen image tag to a chosen environment.

### 1.12 Open decisions

These need an answer from the team or the course staff.

1. **Authentication and authorization model:** for authentication, the options are (a) a simple login in the Company & Membership service with JWT issued by that service, (b) an external identity provider such as Microsoft Entra ID, (c) sign-in with Google, or a combination, such as Google next to the app's own login. Not needed for Stage 1.
2. **Managed products for the databases:** which managed PostgreSQL and MongoDB to use in `staging` and `production` (see 1.10).
3. **Infrastructure as code:** plain Azure CLI scripts, or Terraform / Bicep for the AKS cluster.
4. **Charity organizations:** seeded data only, or an admin endpoint to add them. Not needed for Stage 1.
5. **Currency:** single currency (EUR) or multiple. Default assumption: EUR only.
6. **Frontend language:** Slovenian, English, or both. Default assumption: English UI with Slovenian project docs (see also item 21).
7. **Shared client code:** should a service publish a client for the others to import (a package at its repository root, or a small separate module)? Today each service writes its own `internal/client` against the contract in `api/`, which shares no code and keeps the repositories independent, and that stays the default. Whether code is shared between repositories is discussed in issue #6 (see also item 22).
8. **Centralized logging:** where the logs are collected, chosen mainly by cost. Azure Monitor / Log Analytics is evaluated first because it integrates with AKS. Grafana Loki is the alternative. Centralized logging, including log-based alerts, is required for the corresponding project criterion. Until it is in place, `kubectl logs` is used for debugging.
9. **Secret management in production:** Azure Key Vault with Workload Identity and the Secrets Store CSI Driver is a possible later solution instead of plain Kubernetes Secrets (see 1.9).
10. **Hosting of RabbitMQ in `staging` and `production`:** decided by the cost. The options are (a) inside the AKS cluster, installed with the shared chart or an operator, which needs no extra service but uses the cluster's resources and has to be kept running by the team, or (b) a managed RabbitMQ service, which is a third-party service, because Azure has no managed RabbitMQ of its own, and costs money on top of the cluster. Either answer needs no change in the services (see 1.10).
11. **Container registry:** default assumption: Azure Container Registry.

**Contradictions to resolve.** Statements in this plan, or between this plan and another document or an issue, that do not fit together. Both sides stay as they are until the team decides.

12. **Where events are defined:** 1.7 plans the events and their payloads in the stage documents, while 1.8 defines event payloads in `api/`, whose documents have an "Events" section. 2.3 also says that a stage document contains only the scope of the stage.
13. **Paths of impact data:** 1.6 allows nesting only under a parent in the same service, but its own examples `/companies/{id}/impact` and `/users/me/impact` nest impact, owned by `donation-impact`, under companies and users, owned by `company-membership`.
14. **`status` in error bodies:** 1.6 says that a body never repeats the HTTP status code and has no `status` field, but the RFC 9457 error format, also required by 1.6, defines a `status` field with that code. It is also unclear whether the rule forbids a resource's own `status` field, which the example `/challenges?status=active` implies.
15. **HTTPS between services:** 1.3 says synchronous calls use HTTPS through the gateway, but the local cluster has only HTTP so far (1.5), and the services listen on plain HTTP behind the gateway, where TLS terminates (1.6, 1.9). It has to be decided whether calls between services really go through the gateway, and with which protocol in each environment.
16. **Who enforces the employee data rules:** 1.9 says the Donation & Impact service enforces them in its read API, but they also cover data that other services own and serve: membership data (`company-membership`), survey answers (`participation`), and the progress of a challenge (`challenge`). By 1.6, a service does not serve another service's data.
17. **Integration tests:** 2.4 requires integration tests of the REST API and the DB layer, but says that they mock the database, so the DB layer itself is never tested. `make test` (1.4) and the pull request workflow (1.11) run only unit tests, so it is also open where integration tests run.
18. **Contracts after implementation:** 1.4 says the service's OpenAPI spec is the truth after implementation, but other repositories track only the hash of the planned contract in `general` (1.14), which is not kept in sync. A difference is logged only in `changelog/` (2.4), which they do not use to detect changes, so a consumer does not notice it.
19. **How the services are deployed:** 1.10 has an umbrella chart in `general` that deploys all services together, while 1.5 installs each service with its own chart, and 1.11 does not say whether `helm upgrade --install` runs per service or for the umbrella chart, or in which repository the workflow lives.
20. **Service port:** 1.6 fixes the port to 8080 and says ports are set through the Kubernetes Service and not hard-coded elsewhere, but also has a `PORT` variable, which sets the port through the configuration.
21. **Language of the documents:** the default assumption in item 6 is Slovenian project docs, but `CLAUDE.md` says that documents are written in English.
22. **Shared client code, state of the discussion:** item 7 is open and points to issue #6, but that issue is closed with the answer that no shared code is wanted. If this is the decision, item 7 is removed.
23. **MongoDB transactions:** 1.7 applies and records an event in one transaction, but MongoDB supports transactions over several documents only on a replica set or a sharded cluster, while 1.8 only says "a separate MongoDB instance". It has to be a replica set (one node is enough locally), or `challenge` needs another way to be idempotent.

### 1.13 Git workflow and environments

**Branching model: GitHub Flow.**
- `main` is the only long-lived branch and is always deployable.
- All work happens on short-lived branches created from `main` and merged back through a pull request.
- A long-living `dev` branch is deliberately **not** used: long-living branches drift away from production code.
- `staging` and `production` are GitHub Environments, not branches (see 1.11).

**Branch naming convention:** `<initials>/<type>-<descriptive-name>`, for example `ab/feat-add-health-endpoints` for a person with initials AB.
- `<initials>`: the first letter of the first name and the first letter of the surname of the person who owns the branch.
- `<type>`: the kind of change, such as `feat` or `fix`. These are examples, not a complete list.
- `<descriptive-name>`: a short name that says what the branch is for.

**Feature flags are not used.** Deployment and release do not need to be decoupled in this project, and flags would make the code harder to read. Unfinished work stays on its branch until it is ready to merge, so branches must stay small and short-lived.

**Pull requests and merging:**
- No direct pushes to `main`. Every change goes through a pull request.
- A pull request needs one approval and, once CI/CD is set up, passing checks (see 1.11) before it is merged.
- Pull requests are merged with squash and merge. The merged branch is deleted automatically.
- Commit messages and pull request titles follow Conventional Commits. The pull request title is used as the squash commit message on `main`.

These rules are agreed, but the GitHub settings and CI/CD checks that enforce them (branch protection, required checks, automatic branch deletion) are not configured in every repository yet.

### 1.14 CLAUDE.md in every repository

Every service repository and the frontend repository (`ui`) has its own `CLAUDE.md`, created when the repository is initialized (for example with `/init`, then completed from this list). **Nothing that is written in this plan is repeated in a `CLAUDE.md`**: no convention (such as UUID v4, the port, the health endpoints, or money in cents), no stack, no data rule, no git workflow, and no summary of the plan. It links to the plan section instead, so the plan stays the only copy and the two cannot drift apart. A `CLAUDE.md` contains only what is specific to its repository and is not in the plan. The only exception is the standard sections below, which are a template.

**Standard sections (the start of every `CLAUDE.md`)**

These four sections are the same in every repository. Copy them as written.

````markdown
## How to work in this repo

- Plan before editing: outline the approach and surface tradeoffs first. Do not hide confusion behind a confident edit.
- Simplicity first: smallest change that works, no premature abstraction (YAGNI).
- Surgical changes only: touch only what the task names; don't refactor unrelated code.
- State the goal and the definition of done up front; loop until verified against it.
- Ask when the spec is ambiguous; do not guess and ship the guess as fact.
- Stay in scope: no drive-by edits to neighboring code just because you're in the file.
- Tests are truth: run tests and they must pass before you claim done.
- Be concise: short answers, no recap of work you just did unless asked.

## Stack

- The shared stack and the conventions are in `plan.md` (sections 1.2 and 1.6) in the `general` repository. Do not repeat them here.
- Add here only what the plan does not say: the Go version, the libraries chosen in this repository, and the build tooling.
- Prefer the repo's existing libraries over reaching for a new dependency.
- Don't infer the build tooling or the module layout. Read the repo.

## What burned us before

<!-- Guide for the agent: nothing is recorded yet. Do not add anything here on your own and do not invent incidents.
     When the user tells you to add an entry, write one short line: what went wrong, and the check that would have caught it.
     Example of the shape (not a real incident): "A job reported success while some records were skipped. Verify counts after bulk operations." -->

## Keep this file honest

- When you get corrected, add the lesson to this file (update CLAUDE.md) so the next session starts ahead.
````

**Repository-specific items (after the standard sections)**

1. **Purpose and place.** Which service this repository is (the short name from 1.3) and a link to its part of section 2.1 once that section is written.
2. **Link to `general`.** The repository `rso-project-team-14/general`, with a pointer to `plan.md` as the source of truth. Nothing more.
3. **Dependencies on `general` (required).** A table of the files in `general` that this repository depends on, each with a link and the hash of the version that this repository implements: `plan.md`, the API contracts (its own and those of the services it talks to), and the stage document it is implementing. The suggested text below includes the table and how the hashes are checked.
4. **Repository specifics.** The language version, the internal layout of the repository, implementation choices for the events and data rules in 1.7 and 1.8, and deviations from the plan, such as from the conventions in 1.6. A deviation is also reported as a change in `general`.
5. **Commands.** Only the commands beyond the Makefile targets in 1.4, such as how to run the service. Migrations are applied at startup, so there is no command for them. For building the image, loading it into the local cluster, and installing it, link to the repository's `README.md` (see 1.5).
6. **Rules for Claude.** Only rules about behavior that are not in the plan:
    - Stay within this service's responsibility.
    - Do not resolve an open decision from 1.12 silently. Raise it as an issue or a change in `general`.
    - If the plan looks wrong or contradicts the code, say so instead of quietly diverging from it.
    - Never commit secrets.

The frontend's `CLAUDE.md` uses the same items. Its repository specifics (item 4) are things like the Node version, the package manager, and the build and test tooling, and the contracts of the services it calls are rows in the dependency table (item 3).

Suggested text for the dependencies (item 3):

> ## Documents from `general` this repository depends on
>
> These files in the `general` repository (`rso-project-team-14/general`, branch `main`) describe what this repository implements. Each one has a content hash on line 3. "Implemented hash" is the hash of the version of the file that this repository implements.
>
> | File | Link | Implemented hash |
> |---|---|---|
> | `plan.md` | `https://github.com/rso-project-team-14/general/blob/main/plan.md` | _none yet_ |
> | `api/<this-service>.md` | `https://github.com/rso-project-team-14/general/blob/main/api/<this-service>.md` | _none yet_ |
> | `docs/stages/<current-stage>.md` | `https://github.com/rso-project-team-14/general/blob/main/docs/stages/<current-stage>.md` | _none yet_ |
>
> Check each file in the table at the start of every session, and again before you make any change in this repository:
> 1. Read only line 3 of the file. For example: `curl -s https://raw.githubusercontent.com/rso-project-team-14/general/main/plan.md | sed -n 3p`. It looks like `<!-- sha256: ... -->`.
> 2. If the hash is the same as "Implemented hash", the file did not change. Do not re-read it.
> 3. If it is different, or the recorded hash is `none yet`, read the whole file and compare it with this repository. Find what the file now asks for that concerns this repository and that the repository does not do yet, or does differently.
> 4. Surface the result to the user before anything else, even if they asked for something unrelated. Say which file changed and list each change that concerns this repository, in a few words each. Then ask whether to implement the changes now or later. Never implement them silently, and never skip telling the user.
> 5. If the user says now, implement the changes, then write the new hash into the table. If the user says later, do not change the table, so the changes are surfaced again in the next session. If nothing in the file concerns this repository, tell the user so and write the new hash into the table.
>
> The `changelog/` directory in `general` is a historical record for people. Do not use it to detect changes. Read an entry only when you need to understand why something was changed.

---

## Part 2: Microservice internals and delivery stages

### 2.1 Internal logic of each service

TO DO. This section is empty on purpose. The internal logic of each service will be planned together with the user stories and the description of how the application should work. Nothing here is decided yet.

### 2.2 Cross-service flow

TO DO. Empty on purpose, planned together with 2.1. Nothing here is decided yet.

### 2.3 Delivery stages

| Stage | Document | Goal |
|---|---|---|
| 1 | [docs/stages/stage-1-demo.md](docs/stages/stage-1-demo.md) | Basic demo: Kubernetes, the frontend, and the backend APIs only. No business logic, no database, and no calls between services |
| 1.5 | [docs/stages/stage-1-5-mockup.md](docs/stages/stage-1-5-mockup.md) | Clickable mockup of the whole application: one HTML file with no dependencies and made-up data, built from user stories, to show customers before the real functionality is implemented |
| 2 | [docs/stages/stage-2-database-and-calls.md](docs/stages/stage-2-database-and-calls.md) | Connect the databases and make an API call from a service |
| 3 | [docs/stages/stage-3-cloud.md](docs/stages/stage-3-cloud.md) | Empty placeholder, to be planned after Stage 2 is done |

**What a stage document contains.** Only how much of each service and of the UI is implemented in that stage: what is in scope, what is out of scope, which tests are expected, and the checklist. It does not define or repeat configuration, such as the `Makefile`, the structure of a service, the tools, or where the databases run. It links to the section in Part 1 instead, so when the configuration changes, only this plan is changed.

### 2.4 Definition of done (applies to every stage)

- Code merged to `main` through a reviewed pull request.
- Unit tests for domain rules, integration tests for each service's REST API and DB layer (these tests mock the database and the clients, and they apply only in the stages where a REST API, a database, or a client is already present, as the stage document says).
- The service's OpenAPI spec matches the implementation, and any difference from the planned contract in `general` is logged in `changelog/`.
- The stage document's checklist is fully ticked, or open items are moved to the next stage with a note.
- `plan.md` is updated if an infrastructure decision changed. Documents in `general` carry a content hash on line 3, recalculated with `scripts/doc-hash.sh` (see `CLAUDE.md`).
