# Stage 2: Database and API call

<!-- sha256: bcdb05995e3b58e1c12a10bea25689108f8ca4a493141fce8fb6671ee3c77128 -->

Back to [plan.md](../../plan.md). Previous stage: [Stage 1.5](stage-1-5-mockup.md). Next stage: [Stage 3](stage-3-cloud.md).

## Goal

Add what Stage 1 left out: connect the databases, and make an API call from a service. This stage is not the minimum viable product. It only adds the two kinds of connections to the working Kubernetes, frontend, and backend setup from Stage 1, and still has no business logic.

## Scope

### In scope
- Each service connects to its own database (PostgreSQL, or MongoDB for `challenge`) through its database part. Where the databases run in each environment and how the connection details reach the services is in `plan.md` sections 1.5 and 1.10. The databases stay empty: no business tables.
- `GET /health/ready` now also checks that the service's own database is reachable, and fails when it is not.
- An API call from a service to another service, or to an external API, through its outgoing-call part. Which call is made is still to be decided.
- The OpenAPI spec of each service, in its own repository, is kept up to date with its endpoints.
- The structure from `plan.md` section 1.4 is now complete: the parts for the database, the outgoing calls, and the migrations are added next to the ones from Stage 1. The migrations are in place, but there are no business tables yet, so there is nothing for them to create.
- The database and the client are mocked in the tests (see "Tests" below).
- Linting: from this stage on, the code of each service passes the linting from `plan.md` section 1.4.

### Out of scope
- RabbitMQ and events.
- Contract documents in the `api/` directory of `general`. As in Stage 1, they are not written in this stage, and they are written later, when the business logic is planned.
- Business logic, authentication, and everything else not named above.

## Tests

In every test the database part and the outgoing-call part are replaced by mocks. A test never uses a real database or makes a real outgoing call, so all the tests run with no database and no network.

- A test of `/health/ready` with a mock database check, once reporting the database as reachable and once as unreachable.
- A test of the logic that makes the API call, with a mock client.

## Checklist

- [ ] Each service connects to its own database
- [ ] `/health/ready` fails when the service's own database is unreachable
- [ ] The API call works in the cloud
- [ ] The structure from `plan.md` section 1.4 is complete, with the database, outgoing-call, and migration parts
- [ ] Tests exist for the readiness check and for the call, with the database and the client mocked, and they pass with no database or network
- [ ] The linting from `plan.md` section 1.4 passes in every service
- [ ] Everything runs in AKS as in Stage 1, now with the databases and the call
