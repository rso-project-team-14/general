#!/usr/bin/env bash
set -euo pipefail

# Directory of this script, so it works from any working directory.
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

kind create cluster --config="$DIR/cluster.yaml"

kubectl --context kind-mi apply --server-side -f https://github.com/envoyproxy/gateway/releases/download/v1.10.1/install.yaml
kubectl --context kind-mi apply -f "$DIR/gateway.yaml"
