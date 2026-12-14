# Stage 1: Basic demo

<!-- sha256: 667e901bd9eddd3d8d2611e4a7bab2744bda86e5f6f8608852fb1fbf0481055a -->

Back to [plan.md](../../plan.md). Next stage: [Stage 2](stage-2-database-and-calls.md).

## Goal

Verify that the Kubernetes cluster and the APIs work. The frontend and the backend run in the cloud, and the frontend page calls the APIs and shows the answers. There is **no Mi business logic**, **no database**, and **no calls from one service to another** in this stage. The database and the calls come in Stage 2.

This stage also starts following the structure of a Go service from `plan.md` section 1.4, so the services already have the shape they will keep later. Only the parts needed now are created: the program start, the configuration, the logic, and the HTTP side. The parts for the database, the outgoing calls, and the migrations come in Stage 2.

## Who does what

- **Agents** implement only the code: the four Go services (the structure, the endpoints, and the tests) and the frontend page.
- **The team** does all the deployment itself, to learn it: the Docker images, the Helm charts, the AKS cluster, the GitHub Actions pipeline, and deploying and checking everything in the cloud.
- An agent working on this stage does not do deployment work. It does not write or change Dockerfiles, Helm charts, pipeline files, or cluster configuration.

## Scope

### In scope
- Four Go services (`company-membership`, `challenge`, `participation`, `donation-impact`), each with:
  - `GET /health/started`: the service finished starting.
  - `GET /health/ready`: the service can handle requests. With no database or outgoing calls yet, it succeeds once the service has started.
  - `GET /health/live`: process is alive.
  - `GET /api/v1/ping`: returns a static JSON response with the service name, version, and time, for example `{"service": "participation", "version": "0.1.0", "time": "..."}`.
- The structure of a Go service from `plan.md` section 1.4, with the parts named in the goal. In this stage the logic only builds the ping answer.
- An OpenAPI spec in each service repository that describes its health and ping endpoints. It is written together with the service.
- Building and testing each service with the `Makefile` from `plan.md` section 1.4.
- Small tests of the logic and the handlers (see "Tests" below).
- Frontend page that calls the ping endpoint of each of the four services through the gateway and shows each response (green or red per service).
- Done by the team: a Docker image for each service and for the frontend.
- Done by the team: deployment to the cloud environment (AKS, with Helm and a basic GitHub Actions pipeline), so the page is reachable from the internet and shows all four services answering.

### Out of scope
- Databases. No service connects to a database in this stage, so there is no database part in the services.
- Calls from a service to another service or to outside. There is no outgoing-call part in the services.
- RabbitMQ. It is not set up in this stage.
- Linting. It starts in Stage 2.
- Contract documents in the `api/` directory of `general`. The health and ping endpoints are simple, so they are implemented without a planned contract to generate them from. These documents are written later, when the business logic is planned.
- Everything else: authentication, companies, challenges, participation, donations, impact, events, business rules, database tables, seed data.

## Tests

The tests in this stage are small and need no database, no RabbitMQ, and no network. There is no database and no outgoing call in this stage, so there is nothing to mock. They check that the structure works:

- A test of the logic that checks the ping answer.
- A test of each HTTP handler with a standard test HTTP server, checking the status code and the shape of the JSON.

## Checklist

Implementation (agents):

- [ ] The four service repositories and the `ui` repository (frontend) set up as described in `plan.md` 1.4
- [ ] Each service has the structure from `plan.md` section 1.4 for what exists in this stage, with the logic and the HTTP side separate
- [ ] Each service responds on `/health/started`, `/health/ready`, `/health/live`, and `/api/v1/ping`
- [ ] Each service has an OpenAPI spec for these endpoints in its own repository
- [ ] Each service has the `Makefile` from `plan.md` section 1.4, and it builds the service and runs its tests
- [ ] Tests exist for the logic and the handlers, and they pass with no database or RabbitMQ running
- [ ] Frontend page shows the ping result for all four services

Deployment (the team):

- [ ] Docker images build for all services and the frontend
- [ ] Helm deploys the whole system into AKS
- [ ] GitHub Actions builds the images, runs the tests, and deploys on merge to main
- [ ] The deployed page shows all four services answering from the cloud
