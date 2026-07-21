.PHONY: up down logs lint test build
up:
	docker compose up --build
down:
	docker compose down -v
logs:
	docker compose logs -f
lint:
	npm run lint
test:
	npm run test
build:
	npm run build
