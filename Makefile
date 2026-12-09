# ─────────────────────────────────────────────────────────────────────────────
# wijck.me - day-to-day commands. `make` on its own lists them.
# ─────────────────────────────────────────────────────────────────────────────

.DEFAULT_GOAL := help

.PHONY: help install dev build start typecheck lint fmt test test-e2e test-docker \
        check ci up invalidate down logs

help: ## List all targets
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage: make \033[36m<target>\033[0m\n\n"} \
	  /^[a-zA-Z0-9_-]+:.*##/ { printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2 }' \
	  $(MAKEFILE_LIST)
	@echo ""

# ── Local development ────────────────────────────────────────────────────────

install: ## Install dependencies and the Playwright browser
	pnpm install --frozen-lockfile
	pnpm test:e2e:install

dev: ## Dev server on http://localhost:3000 (drafts visible)
	pnpm dev

build: ## Production build (fails on an invalid post)
	pnpm build

start: ## Serve the production build on http://localhost:3000
	pnpm start

# ── Quality gates ────────────────────────────────────────────────────────────

typecheck: ## TypeScript, no emit
	pnpm typecheck

lint: ## Biome lint + format + import order check
	pnpm lint

fmt: ## Apply Biome formatting and safe lint fixes
	pnpm lint:fix

test: ## Unit tests (Vitest)
	pnpm test

test-e2e: ## Smoke tests: builds, starts on :3123 and runs Playwright
	pnpm test:e2e

test-docker: ## Smoke tests against the running container (make up first)
	BASE_URL=http://localhost:6530 pnpm test:e2e

check: typecheck lint test ## Fast gate: typecheck, lint, unit tests

ci: check build ## Everything CI runs (make ci is the only pipeline definition): check, build, smoke tests
	E2E_SKIP_BUILD=1 pnpm test:e2e

# ── Docker (as deployed on the Mac mini, behind Caddy) ───────────────────────

up: ## Build and start the container on 127.0.0.1:6530 (needs the "caddy" network), then refresh Cloudflare
	docker compose up --build -d
	./scripts/invalidate-cloudflare.sh

invalidate: ## Mark Cloudflare's cached pages stale so visitors get the current build
	./scripts/invalidate-cloudflare.sh

down: ## Stop and remove the container
	docker compose down

logs: ## Tail container logs
	docker compose logs -f
