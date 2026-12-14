# Mi: Project Plan

<!-- sha256: 9b607203e3385189925aec836fe04dd7b000d9ae9973bb0f0799ab4a207033bc -->

This plan is a living document. Infrastructure is shared by every microservice. Service internals and delivery stages are at the end.

---

## Part 1: Shared infrastructure

### 1.1 Product summary

Mi is a cloud-native prototype that connects companies, their employees, and charity organizations. A company creates a charity challenge (for example, a short survey) with a goal and a budget. Employees complete challenges in the web UI. Successful completions advance the shared progress and can trigger a donation to a selected organization. Users see their own challenges and impact. Companies see aggregated results only, never the names of individual employees.

### 1.2 Technology stack

| Area | Choice |
|---|---|
| Frontend | React + TypeScript, responsive SPA, served by nginx |
| Backend | Go, REST APIs, one binary per microservice |
| Data | Database-per-service (one logical DB per service). PostgreSQL for `company-membership`, `participation`, and `donation-impact`. MongoDB for `challenge`, because challenges have varied, unpredictable shapes that suit a document model better than fixed tables |
| Async messaging | RabbitMQ for business events |
| Containers | Docker images per service and for the frontend |
| Orchestration | Kubernetes on Azure Kubernetes Service (AKS) |
| Deployment | Helm charts |
| CI/CD | GitHub Actions: build, test, image push, Helm deploy |
| API contracts | Planned contracts are documents in `general` (`api/`). Once a service is implemented, its OpenAPI 3 spec lives in the service repository and is the truth |

### 1.3 Services at a glance

| Service | Short name | Owns database | Responsibility |
|---|---|---|---|
| Company & Membership | `company-membership` | `company_db` | Companies, memberships, invite codes, user roles within a company |
| Challenge | `challenge` | `challenge_db` (MongoDB) | Challenge templates and challenges, questions, business rules (validity, goal, budget, amount per success), group progress, donation trigger decision. Publishes challenges to other services as events and through the snapshot endpoint |
| Participation | `participation` | `participation_db` | Starting and completing challenges, survey answers, **validation of submissions** against its own read-only copy of the challenges, repeat-prevention |
| Donation & Impact | `donation-impact` | `impact_db` | Charity organizations, donation ledger, personal and aggregated impact |

The frontend is a separate deployable in its own repository, `ui`. It has no database.

Communication rules:
- Synchronous calls: REST over HTTPS, JSON, through the gateway (Kubernetes Gateway API with Envoy, see 1.10).
- Asynchronous calls: RabbitMQ events, see section 1.7.
- A service never reads or writes another service's database.
- A service that needs data from another service calls its REST API or subscribes to events.
- `participation` does not call `challenge` while users complete challenges. It keeps its own read-only copy of the challenges, built from `ChallengePublished` events. The only synchronous call is the snapshot request at startup (see 1.7 and 1.12 item 12).

### 1.4 Repositories

There is no monorepo. Every microservice has its own repository, the frontend has its own repository (`ui`), and `general` holds documentation only.

| Repository | Content |
|---|---|
| `general` | Documentation: plan, stage documents, planned API contracts, changelog, project-wide issues, and the shared Kubernetes files: the local cluster definition (`kind/`, see 1.5) and the shared Helm charts (`charts/`, see 1.10). No implementation code (see `CLAUDE.md`) |
| `company-service` | `company-membership` service |
| `challenge-service` | `challenge` service |
| `participation-service` | `participation` service |
| `impact-service` | `donation-impact` service |
| `ui` | React + TypeScript frontend |

Kubernetes files that are shared by the whole system live in `general`. Files that belong to one service live in that service's repository. The split is in 1.10.

**Source of truth for API contracts**
- Before implementation, the planned contract lives in `general` (`api/`). It is a contract document, not an OpenAPI spec.
- After implementation, the truth lives in the service repository: its code and its OpenAPI spec. The contract in `general` is the plan the service was built from.

Layout of `general`:

```
general/
├── CLAUDE.md                       # rules for working in this repo
├── changelog/                      # one file per change, a historical record for people
├── scripts/
│   └── doc-hash.sh                 # recalculates and checks the content hash on line 3 of every document
├── plan.md                         # this file
├── README.md                       # how to set up the local cluster (see 1.5)
├── kind/                           # the local kind cluster (see 1.5)
│   ├── cluster.yaml                # shared definition of the cluster
│   ├── gateway.yaml                # shared gateway of the local cluster
│   └── bootstrap.sh                # creates the cluster, installs Envoy Gateway, applies gateway.yaml
├── charts/                         # shared Helm charts: umbrella chart, gateway, namespace, local databases and RabbitMQ (see 1.10, not created yet)
├── docs/
│   └── stages/                     # one document per delivery stage
│       ├── stage-1-demo.md
│       ├── stage-2-database-and-calls.md
│       └── stage-3-cloud.md
└── api/                            # planned API contracts, one document per service
    ├── company-membership.md
    ├── challenge.md
    ├── participation.md
    └── donation-impact.md
```

**Structure of a Go service**

Every Go service has the same internal structure in its own repository. The code is split into directories by responsibility, so the logic, the HTTP side, and the database side are separate. The same structure keeps the services easy to review and to compare, and lets new endpoints be added without reorganizing anything. A service creates only the parts that its current stage needs and adds the others later, next to them, without reorganizing anything. Which parts a stage needs is in its stage document (see 2.3).

```
<service-repository>/
├── cmd/<service>/main.go      # starts the program, wiring only
├── migrations/                # versioned database migrations, applied at startup
└── internal/
    ├── config/                # reads the configuration from environment variables
    ├── domain/                # the logic of the service
    ├── http/                  # everything about incoming HTTP connections
    ├── client/                # outgoing calls to other services or to outside
    └── store/                 # the database connection and the queries
```

- `cmd/<service>/main.go` reads the configuration, builds the parts, and starts the HTTP server. It contains no logic.
- `internal/domain` is the logic. It knows nothing about HTTP. It reaches the database through an interface that it defines itself, which lists what the logic needs from storage (for example "save this", "load that", "is the database reachable").
- `internal/http` is the HTTP side: the router, the handlers, the middleware, and the endpoints. A handler only translates between HTTP and the logic. It holds no rules.
- `internal/store` is the database side. It implements the interface that `domain` defines. Because the logic only sees the interface, a test can replace the store with a mock. When the service starts, the store also applies the migrations from the `migrations/` directory.
- `internal/client` is the outgoing calls, to other services or to outside. It only makes the call: it builds the request, sets timeouts, passes the `X-Request-ID` header on, and turns the response into the logic's own types and errors. It holds no rules. Like the store, it implements an interface that `domain` defines, so a test can replace it with a mock. With several targets it gets one subdirectory per target, such as `client/challenge/`.
- `internal/config` reads and validates the configuration variables from 1.6 and hands them to the other parts.
- Dependencies point one way: `http` calls `domain`, and `domain` calls the store and the clients through interfaces that it defines. `store`, `client`, and `domain` know nothing about `http`, and `domain` does not import the `store` or `client` packages. `main.go` connects the parts: it creates the store and the clients and passes them to the logic, and passes the logic to the HTTP side. A handler never uses the store or a client directly, so even the readiness check goes through the logic.
- All Go code except `main.go` is under `internal/`, so other modules cannot import it. A package at the repository root, outside `internal/`, would be added only to publish something to other modules on purpose (see 1.12 item 13).
- Directories for later needs (for example RabbitMQ messaging, which follows the same pattern as the store and the clients) are added next to the ones above when they are needed.
- Adding an endpoint means adding the logic to `domain` and a handler and a route to `http`. `main.go` and the other directories stay as they are. The frontend is not a Go project and has its own layout.

**Makefile of a Go service**

Every Go service repository has a `Makefile` in its root, so that building, testing, and linting are the same command in every service. For now it has three targets and nothing more:

| Target | What it does |
|---|---|
| `make build` | Compiles the service into the binary `bin/<service>`. |
| `make test` | Runs the unit tests of the whole module and shows the result of each package on its own line: green if the package passed, red if it failed (including a failing test or a package that does not compile). It ends with a summary line, green if every test passed and red if anything failed, and it fails if any test failed. |
| `make lint` | Runs `go vet` on the whole module and checks that every Go file is formatted with `gofmt`. It fails if `go vet` reports a problem or a file is not formatted, and lists those files. |

The unit tests are always run through `make test`, and linting through `make lint`, by people, by agents, and by the pipeline. The linting and the coloured test output use only the tools that come with Go and standard shell tools (`bash` and `awk`), so nothing has to be installed for them. The colours are plain ANSI codes, which terminals and the GitHub Actions log both show. `make lint` only checks: it never reformats files, so formatting is fixed with `gofmt -w .` (or the editor). Other targets (for example running the service) are added later, only when they are decided. The Makefile does not build Docker images and does not deploy.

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

The `bin/` directory is not committed. The frontend is not a Go project, so this Makefile does not apply to it.

### 1.5 Local development environment

Local development is set up in a Kubernetes cluster created with [kind](https://kind.sigs.k8s.io/) (Kubernetes in Docker), so local runs use the same Kubernetes resources and Helm charts as AKS instead of a separate docker-compose stack. Setting up the cluster is described in `README.md` in `general`. Each service repository (and `ui`) describes in its own `README.md` how to build its image, load it into the cluster, and install it with its chart. Services can be brought up one at a time, and a team member may use their own script to bring up all of them at once.

- **One shared definition.** The cluster is defined once, in `kind/cluster.yaml` in `general`, so every team member and every repository gets the same cluster. It is shared infrastructure, not the code of one service, which is why it lives here. A service repository does not keep its own cluster definition.
- **Reproducible.** The node image is pinned by version and digest. Everyone uses the same cluster name, `mi`. A change to the cluster definition is a change to this plan and gets a changelog entry.
- **Shape.** One control-plane node and one worker node, so workloads, including the Envoy proxy, are scheduled on the worker as in AKS while the cluster still fits on a laptop.
- **Kubernetes version.** The node image is the default of kind v0.33.0 (Kubernetes 1.37). Once the AKS version is chosen, the node image is pinned to the same minor version.
- **Entry point.** The cluster entry point is the same Gateway API `Gateway` with Envoy as in AKS (see 1.10). Locally the Envoy Service is a NodePort Service with fixed NodePorts, which the cluster maps to `localhost` on the worker node. The cluster binds the ports only on `127.0.0.1`, so it is not reachable from the network. No `kubectl port-forward` is needed.
- **Ports.** This table is the only place where the local ports are decided. The files repeat them only because they need them, and they must match it:

  | Traffic | Gateway listener and Envoy Service port | NodePort | Host address | Set in |
  |---|---|---|---|---|
  | HTTP | 8080 | 30080 | `http://localhost:8080` | listener and NodePort in `kind/gateway.yaml`, host mapping in `kind/cluster.yaml` |
  | HTTPS | 8443 | 30443 | `https://localhost:8443` | reserved: mapped in `kind/cluster.yaml`, the listener is added when the local cluster gets TLS |

  The ports of the services themselves are not part of this table: each service listens on 8080 inside its container (see 1.6) and is reached only through the gateway.

  The UI and the APIs share this one address: the UI is at `http://localhost:8080/`, and the APIs are at `http://localhost:8080/api/<service>/` (see 1.10). The UI therefore calls the APIs on its own origin, and no other host port is used locally.
- **Setup.** `kind/bootstrap.sh` creates the cluster, installs Envoy Gateway, and applies `kind/gateway.yaml`, which holds the shared `GatewayClass`, `Gateway`, and `EnvoyProxy` configuration of the local cluster. Envoy Gateway is pinned to one version (v1.10.1), so everyone runs the same one. The services are installed afterwards with their own charts (see 1.10).
- **Scripts.** The scripts for the local cluster, in `general` and in the service repositories, are bash scripts with a `#!/usr/bin/env bash` shebang and `set -euo pipefail`, so they stop at the first error. They find their files relative to their own location, not the current directory, so they can be run from any path. Every `kubectl` command in them names the context of the local cluster (`--context kind-mi`), so a script never acts on another cluster, such as AKS, that happens to be the current context.
- **Databases.** The local cluster runs its own PostgreSQL and MongoDB inside the cluster, with the same split as in AKS: one PostgreSQL instance with the three PostgreSQL databases, and one MongoDB instance with `challenge_db` (see 1.8). They are deployed by the shared chart in `general`, switched on by a Helm condition that is on only in the local values (see 1.10). A local cluster never connects to the managed databases of `staging` or `production`. Each team member's cluster has its own databases, so their data is local test data only, and it is lost when the cluster is deleted. The services do not know where their database runs: they get the connection string and credentials from a Kubernetes Secret, the same way as in AKS.
- **RabbitMQ.** RabbitMQ is handled the same way as the databases. The local cluster runs its own RabbitMQ inside the cluster, deployed by the shared chart in `general` and switched on by a Helm condition that is on only in the local values (see 1.10). A local cluster never connects to the managed RabbitMQ of `staging` or `production`. Its messages are local test data only and are lost when the cluster is deleted. The services get `RABBITMQ_URL` and its credentials from a Kubernetes Secret, the same way as in AKS.

### 1.6 Runtime conventions (apply to every service)

- **Ports:** HTTP on 8080 inside the container. Ports are set through the Kubernetes Service, not hard-coded elsewhere. The frontend is the exception: its nginx listens on 80 inside its container, and its Service still exposes 8080 and targets port 80.
- **Base path and API versioning:** inside a service, REST endpoints live under `/api/v1/...`, so every service has the same paths, for example `/api/v1/ping`. From outside, the path is `/api/<service>/v1/...`: the gateway adds the service name to the path (see 1.10).
  - The major API version is part of the URL (`v1`, `v2`, ...).
  - A breaking change needs a new major version. Backward-compatible changes stay in the current version.
  - Each service versions its API on its own. A new version of one service does not change the version of the others.
  - An older version stays available until all of its consumers have moved to the new one.
  - The health endpoints are not versioned.
  - The service's OpenAPI spec is kept in sync with the implementation (see 1.4).
- **Endpoint naming:** every service names its endpoints the same way. The paths below are the part after `/api/v1`.
  - Paths name resources with nouns, never verbs. The HTTP method is the verb: `GET /challenges`, not `/getChallenges`.
  - A collection, meaning a resource that can exist many times and has an ID, has a plural name, also when one item is read from it: `/challenges` and `/challenges/{id}`, never `/challenge/{id}`.
  - A singleton, meaning a resource that exists exactly once for its parent and has no ID, has a singular name: `/challenges/{id}/progress`, `/companies/{id}/impact`. It has no ID in the path, is returned as a single object, and usually has only `GET` and `PATCH`, because it exists together with its parent.
  - Path segments are lowercase, with words joined by hyphens (kebab-case): `/invite-codes`, not `/inviteCodes` or `/invite_codes`. There is no trailing slash and no file extension.
  - The ID of a resource is a path segment: `/challenges/{id}`, not `/challenges?id=...`.
  - Filtering, sorting, and paging use query parameters, never path segments: `/challenges?companyId=...&status=active&limit=20`. Query parameter names are camelCase, the same as the JSON fields.
  - Nesting is at most one level deep, and only for a resource that belongs to its parent in the same service: `/companies/{id}/invite-codes` in `company-membership`. A resource owned by another service is never nested under this service's paths, because a service does not serve another service's data. It is reached through the owning service, filtered by the parent's ID: the participations of a challenge are `GET /api/participation/v1/participations?challengeId=...`, not `/challenges/{id}/participations` in `challenge`.
  - The current user is `me`: `/users/me/impact`.
  - Methods: `GET` reads, `POST` on a collection creates (`201` with a `Location` header), `PATCH` changes some fields, `PUT` replaces the whole resource and is used only when that is really meant, and `DELETE` removes.
  - An action that is more than editing fields, such as closing a challenge or revoking an invite code, is `POST /{collection}/{id}/{verb}`, with the verb in lowercase kebab-case: `POST /challenges/{id}/close`, `POST /invite-codes/{id}/revoke`. A change of state is always such an action, even if it only changes a status field. A plain edit of fields stays `PATCH /{collection}/{id}`.
  - Utility endpoints that are not resources are named for what they do and are the only exceptions to these rules: `/ping`, `/challenges/snapshot`, and the health endpoints.
- **Health:** three endpoints, one for each Kubernetes probe type.
  - `GET /health/started`: the service finished starting (configuration loaded, migrations applied, connections made, and for `participation` the challenge bootstrap complete). Until it succeeds, Kubernetes does not run the other two probes.
  - `GET /health/ready`: the service can handle requests now (its database and RabbitMQ are reachable). If it fails, the pod gets no traffic but is not restarted.
  - `GET /health/live`: the process is alive and not stuck. It checks no dependencies. If it fails, the container is restarted.
- **Configuration:** the services follow the Twelve-Factor App approach to configuration: everything that differs between environments comes from environment variables.
  - Variables (per service): `PORT`, `DATABASE_URL`, `RABBITMQ_URL`, `LOG_LEVEL`, `SERVICE_NAME`. `DATABASE_URL` is a PostgreSQL connection string, except in `challenge`, where it is a MongoDB connection string.
  - `internal/config` reads the variables into a typed `Config` struct and validates it at startup. If a required value is missing or invalid, the service fails fast: it logs the error and exits. A value is required only if the service uses it at its current stage, so a service that does not connect to RabbitMQ yet does not need `RABBITMQ_URL`.
  - For local development the variables come from the environment or from an optional `.env` file. Only a `.env.example` with placeholder values is committed, never a `.env`.
  - In Kubernetes the variables come from ConfigMaps and Secrets (see 1.9 and 1.10).
  - No configuration server, Azure App Configuration, or separately managed etcd instance is used at this stage.
- **Logging:** structured JSON logs to stdout, written with Go's standard `log/slog` library.
  - The log level is set with `LOG_LEVEL`.
  - Log lines use the same field names in every service, where they apply: `time`, `level`, `service`, `msg`, `request_id`, `method`, `path`, `status`, `duration_ms`. `msg` is the message field, the default name in `log/slog`.
  - Each request has an `X-Request-ID` header. It is generated at the edge if missing, returned in responses, passed on in calls to other services, and included in every request-related log line as `request_id`.
  - Credentials, tokens, and sensitive user data are never logged.
  - Logging to stdout does not depend on where the logs are collected. Centralized logging is an open decision (see 1.12 item 14). Until it is in place, `kubectl logs` is used for debugging.
- **Response bodies:** every service shapes its JSON responses the same way.
  - The HTTP status code carries the result (for example 200, 201 with a `Location` header, 204 with no body, 400, 404, 409, 422). The body never repeats it, so there is no `success` or `status` field.
  - A single resource is returned as the object itself, with no envelope, for example `{"id": "...", "title": "..."}`.
  - A list is always returned in the same wrapper, never as a bare top-level array: `{"items": [...], "nextCursor": "..."}`.
  - A list that belongs to one resource and can grow (for example the invite codes of a company) is not embedded in that resource. It has its own list endpoint, such as `/companies/{id}/invite-codes`, or, if another service owns the list, a filter on that service's collection (see "Endpoint naming" above), so a single resource never needs paging.
  - Field names are camelCase, the same as in the event payloads (see 1.7).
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

> **Not finished.** This plan for the RabbitMQ events is a first draft and will surely be reworked. Treat the exchange, routing keys, event names, payloads, and delivery rules below as provisional.

- **Broker:** RabbitMQ.
- **Exchange:** one topic exchange `mi.events`, durable.
- **Routing keys:** `challenge.completed` and `donation.authorized`.
- **Delivery:** at-least-once. Every consumer must be idempotent.
- **Queues:** one durable queue per consuming service, bound to the routing keys it needs. For example, `challenge.challenge-completed`.
- **Failures:** each queue has a dead-letter exchange `mi.events.dlx`. Messages that fail after 3 retries go there and are logged.
- **Idempotency:** every consumer keeps a `processed_events(event_id PRIMARY KEY, processed_at)` table in its own database (a `processed_events` collection with `event_id` as `_id` in `challenge_db`). The event is applied and recorded in the same transaction.

Event envelope (JSON, every event):

```json
{
  "eventId": "uuid-v4",
  "type": "ChallengeCompleted",
  "version": 1,
  "occurredAt": "2026-11-09T12:00:00Z",
  "producer": "participation",
  "payload": { }
}
```

Event catalog:

| Event | Producer | Consumers | Payload (summary) |
|---|---|---|---|
| `ChallengePublished` | challenge | participation | `challengeId`, `companyId`, `version`, `type`, `validFrom`, `validUntil`, `questions`, and the other fields `participation` needs to validate a submission, as fixed by the contract in `api/`. Not the budget, goal, or progress |
| `ChallengeCompleted` | participation | challenge | `participationId`, `challengeId`, `companyId`, `userId`, `completedAt` |
| `DonationAuthorized` | challenge | donation-impact | `donationId`, `challengeId`, `companyId`, `organizationId`, `amount`, `currency`, `sourceChallengeIds` |

`ChallengePublished` is emitted when `challenge` receives a new challenge. The payload carries exactly the data `participation` needs at that `version`, as fixed by the contract, not the whole challenge. Which other changes emit events (edit, close, withdraw) is an open decision, see 1.12 item 12.

`ChallengeCompleted` is only published after the submission passed validation in `participation`, so the payload carries no validity flag. Whether payloads carry `userId` is an open decision, see 1.12 item 9.

Payloads are versioned through the `version` field. A breaking change means a new version number, and the old version stays supported until all consumers have moved on.

**Read-only copy of the challenges in `participation` (decided)**

`participation` validates submissions itself, against its own read-only copy of the challenges. It does not call `challenge` when a user completes a challenge.

- **The copy is built from events.** When `challenge` receives a new challenge, it emits `ChallengePublished`. `participation` consumes the event and updates its copy in its own database. It applies an event only if its `version` is higher than the stored one, so duplicate and old events do no harm.
- **The copy holds only the contract fields.** These are the fields `participation` needs for validation (type, validity window, status, questions and their rules), as fixed by the contract in `api/`. It never holds the budget, the goal, or the progress, which stay in `challenge`. `participation` never reads or writes the database of `challenge`.
- **Bootstrap through the snapshot endpoint.** `challenge` provides a service-to-service endpoint, `GET /api/v1/challenges/snapshot`, that returns the current state (the latest version) of all challenges, paginated like every list (see 1.6). It is not routed through the public gateway. A `participation` that starts for the first time, or restarts and has lost its copy, rebuilds the copy from it: it subscribes to the events first, then loads the snapshot, applying the same version rule, so no event is missed. `/health/started` stays failing until this bootstrap is complete (see 1.6).
- **Consequences.** `participation` keeps working when `challenge` is down, and only misses new challenges until it is back. The copy is eventually consistent: a challenge created a moment ago may be unknown to `participation`, and a submission for it is rejected until the event arrives.
- **`participation` stays a separate service.** Per-user attempts and group-wide counters in `challenge` are different consistency problems, and `participation` owns validation and the copy, so it is not a thin service.

The open questions about this design are in 1.12 (items 10, 11, and 12).

### 1.8 Data ownership and schema rules

- One logical database per service. The three PostgreSQL databases live in the same PostgreSQL instance, and `challenge_db` lives in a separate MongoDB instance. In `staging` and `production` these are managed instances. In the local cluster they run inside the cluster (see 1.5 and 1.10). Each service has its own credentials with access to its own database only.
- PostgreSQL schema changes go through versioned migration files in each service's `migrations/` folder, applied at startup.
- MongoDB (`challenge_db`) has no fixed table schema, so the flexible challenge shape is allowed. Fields every challenge must have (type, validity period, goal, budget, amount per success) are enforced by a MongoDB JSON Schema validator on the `challenges` collection. Challenge-specific content (for example survey questions) can vary per challenge. Indexes are created at startup.
- **No coupling between databases.** Services share no tables and no schema, and how `challenge` stores a challenge internally is private to it. What one service sends to another is defined by a **fixed contract** in `api/` (endpoint shapes and event payloads). A consumer receives only the data it needs and keeps it in its own tables, shaped for its own use.
- No foreign keys across databases. A reference to another service's entity is a plain UUID.
- A service may keep a **read-only copy** of another service's data, built from events and the snapshot endpoint of the owner (see 1.7). The copy is never written by anything except the event and snapshot handling, and the owner stays the only source of truth. The one such copy for now is the challenges in `participation_db`. It holds only the fields named in the `ChallengePublished` contract, in normal columns of `participation_db` (PostgreSQL), with no JSONB or free-form data, because the contract is fixed.
- Monetary amounts are stored as integers in cents, with an ISO 4217 currency code.

### 1.9 Security and privacy

- Authentication and authorization model: **open decision**.
- Aggregated company views must never expose individual employee names or IDs. The Donation & Impact service enforces this in its read API. Company views contain counts and sums only.
- Invite codes are random, single-company, expire, and have a use limit.
- Secrets (database passwords, RabbitMQ credentials) live in Kubernetes Secrets, not in Helm values or the repo.
- The frontend and backend only talk over HTTPS in AKS. TLS terminates at the gateway.

### 1.10 Kubernetes and Helm layout

- One Deployment and one Service per microservice and one for the frontend.
- One Helm chart per service, plus an umbrella chart that deploys all of them together.
- **Where the Kubernetes files live.** Files shared by the whole system live in `general`, under `charts/`. Files that belong to one service live in that service's repository, next to its code.
  - **In `general`:** the umbrella chart, and the shared resources that no single service owns: the Gateway API `GatewayClass` and `Gateway`, the Envoy Gateway configuration (including the NodePort setup for the local cluster, see 1.5), the namespace, and the in-cluster PostgreSQL, MongoDB, and RabbitMQ of the local cluster (see the databases and RabbitMQ items below). The local cluster definition is also here (`kind/`, see 1.5). Until the shared chart in `charts/` is created, the shared gateway resources of the local cluster are plain manifests in `kind/gateway.yaml`.
  - **In each service repository (and in `ui`):** the chart of that service: its Deployment, Service, ConfigMap, the `HTTPRoute` for its own path, and its values per environment (local, `staging`, `production`). The `HTTPRoute` attaches to the shared `Gateway` from `general`, so a service never defines its own gateway. Until a repository's chart is created, it keeps plain manifests for the local cluster (Deployment, Service, and `HTTPRoute`) in `deployment/kind/`, the same way the shared gateway resources are kept in `kind/gateway.yaml`.
  - The umbrella chart uses the service charts as dependencies, so each service repository publishes its chart as a versioned package. Where they are published follows the container registry decision in 1.11.
- Resources per container: small requests and limits, enough to fit a student-sized AKS node pool.
- Startup, readiness, and liveness probes use `/health/started`, `/health/ready`, and `/health/live`.
- Configuration in ConfigMaps, credentials in Secrets, both referenced from the Deployment. The image itself carries no environment-specific values, so the same image runs in every environment. The frontend reads its environment-specific settings at runtime from `/config.json`, which its ConfigMap mounts into the nginx container. Nothing environment-specific is built into the frontend bundle, and everything in `config.json` is visible to every browser, so it never holds secrets.
- Environment-specific configuration is kept in the Helm values of each environment. Actual secrets are never stored in Git (see 1.9).
- Changes to environment-based configuration must trigger a rolling update of the affected Deployment so that the pods receive the new values.
- **Gateway API with Envoy, not an Ingress.** The nginx Ingress controller is not used, because it is no longer supported. The cluster entry point is a Kubernetes Gateway API `Gateway`, with Envoy as the implementation behind it. `HTTPRoute` resources route `/` to the frontend and `/api/<service>/` to the matching service, where `<service>` is the short name from 1.3 (`company-membership`, `challenge`, `participation`, or `donation-impact`). The gateway rewrites the path before it reaches the service: it removes the service name, so `/api/challenge/v1/ping` arrives at the `challenge` service as `/api/v1/ping`. The services themselves never see the service name in the path. The frontend container still serves its static files with its own nginx, which is unrelated to the Ingress controller.
- **Databases: managed in `staging` and `production`, in the cluster locally.** In `staging` and `production`, PostgreSQL and MongoDB are managed services, not run inside the cluster, and no chart deploys a database there. Which managed products are used is still to be chosen. In the local cluster, the shared chart in `general` deploys PostgreSQL and MongoDB inside the cluster (see 1.5). A Helm condition in the shared chart decides whether the databases are deployed: it is on in the local values and off in the values of `staging` and `production`. In every environment, each service gets its connection string and credentials from a Kubernetes Secret, so the service and its chart are the same whether the database runs in the cluster or as a managed service.
- **RabbitMQ: managed in `staging` and `production`, in the cluster locally.** The same rule as for the databases. In `staging` and `production`, RabbitMQ is a managed service, not run inside the cluster. Which managed service is used is still to be chosen, see 1.12 item 2. In the local cluster, the shared chart in `general` deploys RabbitMQ inside the cluster (see 1.5), behind a Helm condition that is on in the local values and off in the values of `staging` and `production`. In every environment, each service gets `RABBITMQ_URL` and its credentials from a Kubernetes Secret, so the service and its chart are the same wherever RabbitMQ runs.

### 1.11 CI/CD

GitHub Actions builds, tests, and deploys the system. Deployments target two **GitHub Environments**, `staging` and `production`. Each environment holds its own secrets, variables, and optional protection rules (such as required reviewers), so the same workflow deploys to either one. See 1.13 for the branching model.

GitHub Actions workflows:
1. **On pull request:** lint (`make lint`), unit tests (`make test`), OpenAPI validation, Docker build (no push). Once these workflows exist, they are required checks for merging (see 1.13).
2. **On merge to main:** build and tag images, push to the container registry, and deploy to the `staging` environment with `helm upgrade --install`. Deployment to `staging` is automatic.
3. **Promotion to production:** the same image tags that passed in `staging` are deployed to the `production` environment. Promotion is manual: it never happens automatically after a deploy to `staging`.
4. **Manual:** deploy a chosen image tag to a chosen environment (`staging` or `production`).

Container registry: **open decision**. Default assumption: Azure Container Registry.

### 1.12 Open decisions

These need an answer from the team or the course staff.

1. **Authentication:** Options are (a) a simple login in the Company & Membership service with JWT issued by that service, (b) an external identity provider such as Microsoft Entra ID. Not needed for Stage 1.
2. **Managed products for the data services:** PostgreSQL, MongoDB, and RabbitMQ are already decided as managed services in `staging` and `production`, and run inside the cluster locally (see 1.5 and 1.10). Which managed products to use is still to be chosen. For RabbitMQ that is a third-party service, because Azure has no managed RabbitMQ of its own.
3. **Infrastructure as code:** plain Azure CLI scripts, or Terraform / Bicep for the AKS cluster.
4. **Charity organizations:** seeded data only, or an admin endpoint to add them. Not needed for Stage 1.
5. **Currency:** single currency (EUR) or multiple. Default assumption: EUR only.
6. **Frontend language:** Slovenian, English, or both. Default assumption: English UI with Slovenian project docs.
7. **Donation timing:** does a donation fire on every successful completion (capped by the remaining budget, using the amount per success), or once when the group goal is reached? This decides the core logic of the `challenge` service.
8. **Personal challenges:** do they use the same flow as group challenges? If yes, is the goal of a personal challenge just one completion by that user, and does it also trigger a donation?
9. **User identity in events:** should `DonationAuthorized` (and `ChallengeCompleted`) carry `userId`, so `donation-impact` can attribute personal impact, with anonymity enforced only in its company-facing read API? Or should events carry no user data, which makes personal impact harder to compute?
10. **Stale copy in `participation`:** the copy of the challenges is eventually consistent. How long a gap is acceptable between a challenge being created or closed in `challenge` and `participation` knowing about it? Is a periodic re-sync from the snapshot endpoint needed as a safety net, or is the snapshot at startup enough?
11. **Shape of the contract and new challenge types:** the `ChallengePublished` contract is fixed, and `participation` stores it in normal columns. Challenges can still differ in content (survey questions now, other types later). How are the questions and validation rules expressed as fixed fields? And how is a new challenge type added later, for example as a new contract version that `participation` handles next to the old one? Survey is the only type for now.
12. **Replication details (proposed defaults in brackets):** event granularity [one `ChallengePublished` event with the contract fields per new version]. Events for edit, close, and withdraw [not decided; a withdrawn or closed challenge needs some event, otherwise `participation` keeps accepting it]. Order and duplicates [apply only if the version is higher]. Snapshot endpoint shape [paginated, latest version of every challenge, optional filter by company]. Startup [`participation` not started until the bootstrap is complete].
13. **Shared client code:** should a service publish a client for the others to import (a package at its repository root, or a small separate module)? Today each service writes its own `internal/client` against the contract in `api/`, which shares no code and keeps the repositories independent, and that stays the default. Whether code is shared between repositories is discussed in issue #6.
14. **Centralized logging:** the services log to stdout (see 1.6), but where the logs are collected is still to be chosen, mainly by cost. Azure Monitor / Log Analytics is evaluated first because it integrates with AKS. Grafana Loki is the alternative. Centralized logging, including log-based alerts, is required for the corresponding project criterion.
15. **Secret management in production:** for now the credentials live in Kubernetes Secrets (see 1.9). Azure Key Vault with Workload Identity and the Secrets Store CSI Driver is a possible later solution for production. It is not decided.

### 1.13 Git workflow and environments

**Branching model: GitHub Flow.**
- `main` is the only long-lived branch and is always deployable.
- All work happens on short-lived branches created from `main` and merged back through a pull request.
- A long-living `dev` branch is deliberately **not** used: long-living branches drift away from production code.

**Branch naming convention:**

```
<initials>/<type>-<descriptive-name>
```

- `<initials>`: the first letter of the first name and the first letter of the surname of the person who owns the branch.
- `<type>`: the kind of change, such as `feat` or `fix` (the comment says "feat/fix/etc.", without listing every type).
- `<descriptive-name>`: a short name that says what the branch is for.
- Example, for a person with initials AB: `ab/feat-add-health-endpoints`.

**Staging through GitHub Environments, not branches.**
- Two environments exist: `staging` and `production`. `staging` lets the microservices be tested together in a realistic setting before release.
- Both are implemented with GitHub Environments (for environment-scoped secrets, variables, and optional approvals), not with separate branches.
- Changes merged to `main` deploy to `staging` first. Promotion to `production` is a separate workflow step, see 1.11.

**Feature flags are not used.**
- Deployment and release do not need to be decoupled in this project, and flags would make the code harder to read.
- Unfinished work stays on its branch until it is ready to merge, so branches must stay small and short-lived.

**Pull requests and merging:**
- No direct pushes to `main`. Every change goes through a pull request.
- A pull request needs one approval before it is merged.
- Once CI/CD is set up, its checks (see 1.11) must pass before a pull request is merged.
- Pull requests are merged with squash and merge. The merged branch is deleted automatically.
- Commit messages and pull request titles follow Conventional Commits. The pull request title is used as the squash commit message on `main`.
- Deployment to `staging` is automatic, and promotion to `production` is manual (see 1.11).

These rules are agreed, but the GitHub settings and CI/CD checks that enforce them (branch protection, required checks, automatic branch deletion) are not configured in every repository yet.

### 1.14 CLAUDE.md in every repository

Every service repository and the frontend repository (`ui`) has its own `CLAUDE.md`, created when the repository is initialized (for example with `/init`, then completed from this list). **Nothing that is written in this plan is repeated in a `CLAUDE.md`.** That includes a convention such as UUID v4 or the port, the stack, and any rule from 1.8 or 1.13. The `CLAUDE.md` links to the plan section instead, so the plan stays the only copy and the two cannot drift apart. A `CLAUDE.md` contains only what is specific to its repository and is not in the plan. The standard sections below are the template itself and are copied as they are.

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

After the standard sections, add the repository-specific items below. They are links and specifics, never copies of the plan.

A service's `CLAUDE.md` should contain:

1. **Purpose and place.** Which service this repository is (the short name from 1.3) and a link to its part of section 2.1 once that section is written. Do not copy the description of its responsibility.
2. **Link to `general`.** The repository `rso-project-team-14/general`, where the plan lives, with a pointer to `plan.md` as the source of truth. Nothing more. In particular, no summary of the plan, and no restating of the git workflow, which is in 1.13.
3. **Dependencies on `general` (required).** A table of the files in `general` that this repository depends on, each with a link and the hash of the version that this repository implements. The files are `plan.md`, the API contracts it depends on (its own and those of the services it talks to), and the stage document it is implementing. The suggested text below defines how the hashes are checked: at the start of every session and before every change, and a change in `general` is shown to the user, who decides whether it is implemented now or later.
4. **Repository specifics.** Only what is specific to this repository and is not in the plan: the language version, the internal layout of the repository, deviations from the conventions in 1.6, and implementation choices for the events and data rules in 1.7 and 1.8. Never restate a convention or rule from the plan (for example UUID v4, the port, the health endpoints, money in cents, the database-per-service rule). If this repository has to differ from the plan, say so here as a deviation, and report it as a change in `general`.
5. **Commands.** Only the commands beyond the Makefile targets in 1.4 (`make build`, `make test`, and `make lint`), such as how to run the service. Migrations are applied at startup, so there is no command for them. How to build the image, load it into the local cluster, and install it is in the repository's `README.md` (see 1.5), and the `CLAUDE.md` links to it instead of repeating it.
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

TO DO. This section is empty on purpose. The flows between the services will be planned together with the user stories and the description of how the application should work. Nothing here is decided yet.

### 2.3 Delivery stages

| Stage | Document | Goal |
|---|---|---|
| 1 | [docs/stages/stage-1-demo.md](docs/stages/stage-1-demo.md) | Basic demo: Kubernetes, the frontend, and the backend APIs only. No business logic, no database, and no calls between services |
| 2 | [docs/stages/stage-2-database-and-calls.md](docs/stages/stage-2-database-and-calls.md) | Connect the databases and make an API call from a service |
| 3 | [docs/stages/stage-3-cloud.md](docs/stages/stage-3-cloud.md) | To be planned |

Stage 3 is an empty placeholder. It will be planned after Stage 2 is done.

**What a stage document contains.** A stage document says only how much of each service and of the UI is implemented in that stage: what is in scope, what is out of scope, which tests are expected, and the checklist. It does not define or repeat configuration, such as the `Makefile`, the structure of a service, the tools, or where the databases run. That is in Part 1 of this plan, and the stage document links to the section instead. When the configuration changes, this plan is changed and the stage documents stay as they are.

### 2.4 Definition of done (applies to every stage)

- Code merged to the main branch through a reviewed pull request.
- Unit tests for domain rules, integration tests for each service's REST API and DB layer (these tests mock the database and the clients, and they apply only in the stages where a REST API, a database, or a client is already present, as the stage document says).
- The service's OpenAPI spec (in its own repository) matches the implementation, and any difference from the planned contract in `general` is logged in `changelog/`.
- The stage document's checklist is fully ticked, or open items are moved to the next stage with a note.
- `plan.md` is updated if an infrastructure decision changed. Documents in `general` carry a content hash on line 3, recalculated with `scripts/doc-hash.sh` (see `CLAUDE.md`).
