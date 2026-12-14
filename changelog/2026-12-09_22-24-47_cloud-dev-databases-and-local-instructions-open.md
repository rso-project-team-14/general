# Local development uses cloud dev databases, instructions are an open item

Date: 2026-12-09 22:24:47 UTC

Local development is set up in the kind cluster, and the step-by-step instructions for it are now an open decision. No database runs in the local cluster. The managed PostgreSQL and MongoDB instances in the cloud each hold a dev database for every service, used only from local kind clusters. Staging and production never use the dev databases, and a local cluster never connects to the staging or production databases. The dev databases have their own credentials, limited to the dev databases and never stored in Git, and they are shared by the team, so they hold test data only.

Affected in `plan.md`:
- Section 1.5: the intro states that the instructions are open. The "Usage" bullet with the kind commands is replaced by a "Cluster only" bullet. New "Databases" and "RabbitMQ" bullets.
- Section 1.8: the PostgreSQL databases are in the same managed instance, and the dev databases are in the same managed instances. This replaces "locally and in AKS".
- Section 1.12: item 2 now notes that the RabbitMQ hosting answer also decides how RabbitMQ is reached from the local cluster. Item 16 (data services in the local cluster) is replaced by "Instructions for local development".
- Section 1.14, item 5: the commands stay TBD until the instructions for local development (1.12 item 16) are decided.

Source: decided by the user in a conversation with Claude on 2026-12-09.
