.PHONY: install dev build test lint typecheck format e2e docker-up docker-down seed

install:
	npm install

dev:
	npm run db:setup
	npm run dev

build:
	npm run build

test:
	npm test

lint:
	npm run lint
	npm run format:check
	npm run typecheck

typecheck:
	npm run typecheck

format:
	npm run format

e2e:
	npm run e2e

seed:
	npm run db:setup

docker-up:
	docker compose up --build

docker-down:
	docker compose down -v
