# Stage 2: Database and API call

<!-- sha256: d272a439f30077b638bef585edfb538471b8040651b2759559327bb580acf5a0 -->

Back to [plan.md](../../plan.md). Previous stage: [Stage 1](stage-1-demo.md). Next stage: [Stage 3](stage-3-cloud.md).

## Goal

Add what Stage 1 left out: connect the databases, and make an API call from a service. This stage is not the minimum viable product. It only adds the two kinds of connections to the working Kubernetes, frontend, and backend setup from Stage 1, and still has no business logic.

## Scope

### In scope
- Each service connects to its own database, PostgreSQL, or MongoDB for `challenge`, through a real `internal/store`. In AKS these are the managed instances. In the local cluster they run inside the cluster, deployed by the shared chart in `general` (see `plan.md` 1.5 and 1.10, also for how the connection details reach the services). The databases stay empty: one database per service, no business tables.
- `GET /health/ready` now also checks that the service's own database is reachable, and fails when it is not.
- An API call from a service to another service, or to an external API, through a real `internal/client`. Which call is made is still to be decided.
- The OpenAPI spec of each service, in its own repository, is kept up to date with its endpoints.
- The structure from `plan.md` section 1.4 is now complete, with the `store`, `client`, and `migrations` directories added next to the ones from Stage 1. The step that applies migrations at startup is in place, but there are no business tables yet, so there is nothing for it to create.
- The database and the client are mocked in the tests (see "Tests" below).
- The `lint` target from `plan.md` section 1.4 is added to the `Makefile` of each service, next to `build` and `test` from Stage 1, and the code passes it.

### Out of scope
- RabbitMQ and events.
- Contract documents in the `api/` directory of `general`. As in Stage 1, they are not written in this stage, and they are written later, when the business logic is planned.
- Business logic, authentication, and everything else not named above.

## Tests

In every test the `store` and the `client` are replaced by mocks that implement the interfaces defined by `domain`. A test never uses a real database or makes a real outgoing call. `make test` runs all of them with no database and no network.

- A test of `/health/ready` with a mock `store` check, once reporting the database as reachable and once as unreachable.
- A test of the logic that makes the API call, with a mock `client`.

## Checklist

- [ ] Each service connects to its own database through `internal/store`
- [ ] `/health/ready` fails when the service's own database is unreachable
- [ ] The API call works in the cloud through `internal/client`
- [ ] The `store`, `client`, and `migrations` directories follow the structure in `plan.md` section 1.4, and migrations are applied at startup
- [ ] Tests exist for the readiness check and for the call, with the database and the client mocked, and `make test` passes with no database or network
- [ ] Each service's `Makefile` has the `lint` target, and `make lint` passes
- [ ] Everything runs in AKS as in Stage 1, now with the databases and the call
