# General

## Local development

### Prerequisites
- `kind` installed
- `kubectl` installed

### Steps
First you should setup the cluster from the general repo.
```
cd kind
chmod +x bootstrap.sh port-forward.sh 

# bring up the kind cluster and install Envoy Gateway
./bootstrap.sh

# forwarding the Envoy port to the host
# needed especially on Windows since docker in running on Docker Desktop
./port-forward.sh 
```

All the deployment files for microservices are to be found in their own repos.
On how to install those, refer to the README.md found there. 
You can bring one microservice at a time or create a custom script that brings up all of them at once.