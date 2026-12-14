# Local cluster runs its own databases instead of the managed dev databases

Date: 2026-12-14_09-28-58

Local development no longer uses dev databases in the managed cloud instances. Each local kind cluster runs its own PostgreSQL and MongoDB inside the cluster, with the same split as in AKS: one PostgreSQL instance with the three PostgreSQL databases, and one MongoDB instance with `challenge_db`. The shared chart in `general` (`charts/`) deploys them, and a Helm condition in that chart decides whether they are deployed. It is on in the local values and off in the values of `staging` and `production`, which keep using managed PostgreSQL and MongoDB. The services get the connection string and credentials from a Kubernetes Secret in every environment, so a service and its chart are the same whether the database runs in the cluster or as a managed service. The local data belongs to one team member's cluster and is lost when the cluster is deleted.

Affected:
- `plan.md` section 1.4: the `charts/` line of the layout of `general` lists the local databases.
- `plan.md` section 1.5, "Databases": rewritten. It now describes the in-cluster databases instead of the shared managed dev databases.
- `plan.md` section 1.8, first item: the instances are managed in `staging` and `production` and run in the cluster locally. The reference to dev databases in the managed instances is removed.
- `plan.md` section 1.10: the "In `general`" item lists the in-cluster databases of the local cluster among the shared resources. The item about managed databases is rewritten as "managed in `staging` and `production`, in the cluster locally", with the Helm condition.
- `plan.md` section 1.12, item 2: the managed decision applies to `staging` and `production`, and locally the databases run in the cluster. The open questions (which managed products, RabbitMQ hosting) are unchanged.
- `docs/stages/stage-2-database-and-calls.md`: the database item says the databases are managed in AKS and run in the cluster locally.
- `CLAUDE.md`: the `charts/` line mentions the in-cluster databases of the local cluster.

Source: decided in conversation with the user: in development the databases run in the cluster, controlled by a Helm condition, instead of using the managed databases.
