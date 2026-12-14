#!/usr/bin/env bash
set -euo pipefail

kind create cluster --config=cluster.yaml

kubectl --context kind-mi apply --server-side -f https://github.com/envoyproxy/gateway/releases/download/v1.10.1/install.yaml
kubectl --context kind-mi apply -f gateway.yaml
