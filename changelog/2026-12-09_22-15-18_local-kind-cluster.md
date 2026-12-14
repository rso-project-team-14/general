# Local development runs in a kind cluster defined in general

Date: 2026-12-09 22:15:18 UTC

Added `kind/cluster.yaml`, the shared definition of the local Kubernetes cluster: cluster name `butterfly`, one control-plane node and one worker node, node image pinned by version and digest (`kindest/node:v1.37.0`, the default of kind v0.33.0), and the NodePorts 30080 and 30443 mapped to `localhost:8080` and `localhost:8443` on `127.0.0.1` only.

`plan.md` section 1.5 (Local development environment), which said TBD, now describes the kind cluster: one shared definition in `general`, the pinned node image (to be aligned with the AKS minor version once that is chosen), the node layout, the fixed NodePorts that the local Helm values must use for the Envoy gateway, and the create and delete commands. This replaces the earlier idea of a local docker-compose stack.

Section 1.4: the `general` row now lists the local cluster definition, and the note about deployment files mentions only the Helm charts. Open decision 13 in section 1.12 is narrowed to where the Helm charts live (including the values for the local cluster); the local stack is no longer part of it. New open decision 17: how PostgreSQL, MongoDB, and RabbitMQ run in the local cluster.

`CLAUDE.md`: `kind/` added to what belongs in this repository, as the only configuration kept here.

Source: decided by the user in a conversation with Claude on 2026-12-09.
