# RabbitMQ runs in the cluster locally and is managed in staging and production

Date: 2026-12-14_09-33-52

RabbitMQ follows the same rule as the databases. In `staging` and `production` it is a managed service, not run inside the cluster. In the local kind cluster, the shared chart in `general` deploys RabbitMQ inside the cluster, behind a Helm condition that is on in the local values and off in the values of `staging` and `production`. A local cluster never connects to the managed RabbitMQ. The services get `RABBITMQ_URL` and its credentials from a Kubernetes Secret in every environment, so a service and its chart are the same wherever RabbitMQ runs. This resolves the RabbitMQ part of open decision 1.12 item 2 (run it in the cluster or use a managed service). Which managed RabbitMQ service is used is still open. It is a third-party service, because Azure has no managed RabbitMQ of its own.

Affected:
- `plan.md` section 1.4: the `charts/` line of the layout of `general` lists RabbitMQ next to the local databases.
- `plan.md` section 1.5, "RabbitMQ": rewritten. It no longer points to the open decision and describes the in-cluster RabbitMQ of the local cluster.
- `plan.md` section 1.10: the "In `general`" item lists RabbitMQ among the in-cluster resources of the local cluster. The item "RabbitMQ hosting is an open decision" is replaced by "RabbitMQ: managed in `staging` and `production`, in the cluster locally", with the Helm condition.
- `plan.md` section 1.12, item 2: renamed to "Managed products for the data services". The question whether RabbitMQ runs in the cluster or as a managed service is removed, and only the choice of managed products for PostgreSQL, MongoDB, and RabbitMQ stays open.
- `CLAUDE.md`: the `charts/` line mentions RabbitMQ of the local cluster.

Source: decided in conversation with the user: RabbitMQ is handled the same way as the databases, local in development and managed in `staging` and `production`.
