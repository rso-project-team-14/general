kind create cluster --config=cluster.yaml

kubectl apply --server-side -f https://github.com/envoyproxy/gateway/releases/download/v1.10.1/install.yaml
kubectl apply -f gateway.yaml


