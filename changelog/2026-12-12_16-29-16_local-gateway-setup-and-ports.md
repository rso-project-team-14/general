# Local gateway setup, bootstrap script, and one place for the local ports

Date: 2026-12-12 16:29:16 UTC

Brought `plan.md` in line with the local setup in `kind/` and `README.md`, and consolidated the local ports.

`plan.md`:
- Section 1.4: the layout of `general` now lists `README.md`, `kind/gateway.yaml`, and `kind/bootstrap.sh`, and marks `charts/` as not created yet.
- Section 1.5: the intro says the cluster setup is described in `README.md` and each service repository describes how to install its service. "Shape" says the Envoy proxy also runs on the worker. "Entry point" says the NodePorts are mapped on the worker and no `kubectl port-forward` is needed, and no longer says that the local Helm values of the services set the NodePorts. New "Ports" table: the only place where the local ports are decided (HTTP: listener and Envoy Service port 8080, NodePort 30080, `localhost:8080`; HTTPS reserved: 8443, 30443, `localhost:8443`). The service ports (8080 inside the container, section 1.6) are not part of it. "Cluster only" is replaced by "Setup": `kind/bootstrap.sh` creates the cluster, installs Envoy Gateway pinned to v1.10.1, and applies `kind/gateway.yaml`.
- Section 1.10: until the shared chart in `charts/` exists, the shared gateway resources of the local cluster are plain manifests in `kind/gateway.yaml`.
- Section 1.12 item 16 is narrowed: the cluster setup and where service installation is described are settled. Still open are building and loading the images, connecting to the dev databases, and installing all services at once.

Other files:
- `kind/gateway.yaml`: the Envoy Service type is `NodePort` instead of `LoadBalancer` (kind has no load balancer, so the external IP stayed pending), and comments link each port to the table in section 1.5.
- `kind/cluster.yaml`: the header comment says the mappings are on the worker, points to the table in section 1.5, and marks 30443 as reserved for TLS.
- `README.md`: removed the steps for the deleted `kind/port-forward.sh` and the `chmod` step (`bootstrap.sh` is already executable in Git), added the gateway address and how to delete the cluster, and fixed a stray code fence at the end. It now has a hash line, like every other document.

Verified by running `kind/bootstrap.sh` on a new cluster: the Envoy Service is `8080:30080/TCP`, the Envoy pod runs on `mi-worker`, and `http://localhost:8080` answers (404, because no routes exist yet).

Source: the local setup committed by the team (`README.md`, `kind/bootstrap.sh`, port mappings on the worker) and the request in a conversation with Claude on 2026-12-12.
