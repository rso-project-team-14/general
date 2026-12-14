# RabbitMQ hosting in staging and production is open again

Date: 2026-12-14_16-13-40

Where RabbitMQ runs in `staging` and `production` is an open decision again, decided by the cost. The options are inside the AKS cluster (installed with the shared chart or an operator: no extra service, but it uses the cluster's resources and the team keeps it running) or a managed RabbitMQ service (a third-party service, because Azure has none of its own, which costs money on top of the cluster). This reverts the part of the earlier decision that made RabbitMQ a managed service in `staging` and `production`. RabbitMQ still runs inside the cluster locally, deployed by the shared chart behind a Helm condition. The services reach RabbitMQ only through `RABBITMQ_URL`, so either answer needs no change in them.

Affected:
- `plan.md` section 1.5, "RabbitMQ": no longer says RabbitMQ is handled like the databases or names a managed RabbitMQ. It points to the open decision.
- `plan.md` section 1.10: the RabbitMQ item is now "in the cluster locally, open for `staging` and `production`". The value of the Helm condition for `staging` and `production` follows from the decision.
- `plan.md` section 1.12: item 2 covers only the managed products for PostgreSQL and MongoDB. New item 10, "Hosting of RabbitMQ in `staging` and `production`", with the two options and the cost as the deciding factor.

Source: decided in conversation with the user, who wants RabbitMQ hosting left open because a managed service can cost money on the cloud provider.
