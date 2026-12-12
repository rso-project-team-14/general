# General

<!-- sha256: 873dd8502edcfda08bf65a29f19233a588f505cc44aa2b37a9e64d19314550a1 -->

## Local development

The local cluster and its ports are described in `plan.md` section 1.5.

### Prerequisites
- `kind` installed
- `kubectl` installed

### Steps
First set up the cluster from the `general` repository:
```
cd kind

# bring up the kind cluster, install Envoy Gateway, and apply the shared gateway
./bootstrap.sh
```

The gateway is then reachable at `http://localhost:8080`. No port forwarding is needed, because the cluster maps the gateway's NodePort to `localhost` (this also works with Docker Desktop on Windows).

To remove the cluster: `kind delete cluster --name mi`.

All the deployment files for the microservices are in their own repositories.
For how to build their images, load them into the cluster, and install them, see the README.md there.
You can bring up one microservice at a time, or create a custom script that brings up all of them at once.
