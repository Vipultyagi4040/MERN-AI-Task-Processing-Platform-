# AI Task Processing Platform

Production-oriented MERN application with a Python background worker, Redis queue, Docker, Kubernetes, Argo CD and GitHub Actions.

## Architecture

`Browser -> Nginx/React -> Express API -> MongoDB` and `Express -> Redis list -> Python Worker -> MongoDB`.

## Local prerequisites

- Docker Engine 24+ and Docker Compose v2
- Git

## Run locally

```bash
cp .env.example .env
# Change JWT_SECRET before sharing or deploying
docker compose up --build
```

Open: `http://localhost:8080`

Health endpoint: `http://localhost:8080/health`

## Local development without Docker

Start MongoDB and Redis, then:

```bash
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
cd worker && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt && python worker.py
```

Use host-based values in `.env`, for example `mongodb://localhost:27017/ai_task_platform` and `redis://localhost:6379`.

## API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/tasks` (Bearer token)
- `GET /api/tasks` (Bearer token)
- `GET /api/tasks/:id` (Bearer token)
- `POST /api/tasks/:id/retry` (Bearer token)

## Testing and linting

```bash
npm install
npm run install:all
npm run lint
npm run test
python -m unittest worker/test_worker.py
```

## Deployment

1. Publish `frontend`, `backend`, and `worker` images.
2. Update image values in the infrastructure repository.
3. Apply `argocd/application.yaml` once.
4. Argo CD automatically synchronizes the Kubernetes manifests.

## Required GitHub secrets for CI

- `DOCKERHUB_USERNAME`
- `DOCKERHUB_TOKEN`
- `INFRA_REPO` such as `Vipultyagi4040/ai-task-platform-infra`
- `INFRA_REPO_TOKEN` fine-grained token with contents write permission

## Assumptions

- Redis persistence uses AOF in local Docker Compose.
- Queue delivery is at-least-once. Atomic MongoDB status transition prevents duplicate processing of the same pending task.
- MongoDB/Redis Kubernetes manifests are suitable for assessment or a small cluster; managed services are recommended for production.
- Secrets are templates and must be replaced before deployment.
