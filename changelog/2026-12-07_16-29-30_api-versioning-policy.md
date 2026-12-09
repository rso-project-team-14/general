# API versioning policy

Date: 2026-12-07 16:29:30 UTC

Extended the base path bullet in `plan.md` section 1.6 into "Base path and API versioning". The major API version is part of the URL: `/api/v1/...` inside a service and `/api/<service>/v1/...` through the gateway (the rewrite itself stays described in 1.10). A breaking change needs a new major version, and backward-compatible changes stay in the current one. Each service versions its API on its own. An older version stays available until its consumers have moved on. The health endpoints are not versioned. The OpenAPI spec of a service is kept in sync with the implementation, as already stated in 1.4 and 2.4.

Source: issue #4, agreed by both team members on 2026-12-07.
