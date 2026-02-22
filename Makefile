.PHONY: help install dev build test clean docker-up docker-down db-migrate db-seed db-studio

help: ## Show this help message
	@echo "ReportHarvest - Development Commands"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

install: ## Install all dependencies
	pnpm install

build: ## Build all packages and apps
	pnpm build

dev: ## Start all development servers
	pnpm dev

test: ## Run all tests
	pnpm test

test-coverage: ## Run tests with coverage
	pnpm test -- --coverage

clean: ## Clean all build artifacts
	pnpm clean
	rm -rf node_modules
	rm -rf apps/*/node_modules
	rm -rf packages/*/node_modules

docker-up: ## Start Docker services (PostgreSQL, Redis)
	docker-compose up -d

docker-down: ## Stop Docker services
	docker-compose down

docker-logs: ## View Docker logs
	docker-compose logs -f

db-generate: ## Generate Prisma client
	pnpm --filter @reportharvest/database db:generate

db-migrate: ## Run database migrations
	pnpm --filter @reportharvest/database db:migrate

db-seed: ## Seed database with demo data
	pnpm --filter @reportharvest/database db:seed

db-studio: ## Open Prisma Studio
	pnpm --filter @reportharvest/database db:studio

db-reset: ## Reset database (WARNING: deletes all data)
	pnpm --filter @reportharvest/database db:reset

setup: install docker-up db-generate db-migrate db-seed ## Complete initial setup
	@echo "✅ Setup complete! Run 'make dev' to start development servers."

lint: ## Lint all code
	pnpm lint

type-check: ## Type check all code
	pnpm type-check

format: ## Format code with Prettier
	pnpm format
