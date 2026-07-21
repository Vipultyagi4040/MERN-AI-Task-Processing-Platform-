# AI Task Platform Infrastructure

Kubernetes and Argo CD GitOps repository.

## Deploy

```bash
kubectl apply -f k8s/base/namespace.yaml
kubectl apply -k k8s/overlays/staging
```

Install Argo CD using the official installation manifest, then edit `argocd/application.yaml` and replace `YOUR_GITHUB_USERNAME` before applying:

```bash
kubectl apply -f argocd/application.yaml
```

Replace placeholder Docker Hub username and secret values first.
