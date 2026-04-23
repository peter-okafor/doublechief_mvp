# DoubleChief v1 — Development Makefile
# Manages both the v1 stack (backend + web) and the Vexa stack via a shared Docker network.
#
# Startup order: network → vexa → vexa-migrate → v1

NETWORK   := doublechief_v1
VEXA_DIR  := ../vexa

# Colors
GREEN  := \033[0;32m
YELLOW := \033[0;33m
BLUE   := \033[0;34m
RESET  := \033[0m

.PHONY: help network vexa-up vexa-migrate vexa-down v1-up v1-down v1-build \
        up down build rebuild logs status health

.DEFAULT_GOAL := help

help: ## Show this help
	@printf "\n$(BLUE)DoubleChief v1 — Commands$(RESET)\n\n"
	@awk 'BEGIN {FS = ":.*##"} /^[a-zA-Z_-]+:.*?##/ { printf "  $(YELLOW)%-18s$(RESET) %s\n", $$1, $$2 }' $(MAKEFILE_LIST)
	@printf "\n"

##— Network

network: ## Create the shared Docker network (idempotent)
	@docker network create $(NETWORK) 2>/dev/null \
		&& printf "$(GREEN)Network '$(NETWORK)' created$(RESET)\n" \
		|| printf "$(YELLOW)Network '$(NETWORK)' already exists$(RESET)\n"

##— Vexa

vexa-up: network ## Start the Vexa stack (builds if needed)
	@printf "$(GREEN)Starting Vexa...$(RESET)\n"
	@cd $(VEXA_DIR) && docker compose up -d --build

vexa-migrate: vexa-up ## Run Vexa DB migrations (init if fresh, migrate if existing)
	@printf "$(GREEN)Running Vexa DB migrations...$(RESET)\n"
	@cd $(VEXA_DIR) && make migrate-or-init

vexa-down: ## Stop the Vexa stack
	@printf "$(YELLOW)Stopping Vexa...$(RESET)\n"
	@cd $(VEXA_DIR) && docker compose down

vexa-logs: ## Tail Vexa logs
	@cd $(VEXA_DIR) && docker compose logs -f

##— v1

v1-build: ## Build v1 Docker images
	@printf "$(GREEN)Building v1 images...$(RESET)\n"
	@docker compose build

v1-up: network ## Start the v1 stack (backend + web + postgres)
	@printf "$(GREEN)Starting v1 stack...$(RESET)\n"
	@docker compose up -d

v1-down: ## Stop the v1 stack
	@printf "$(YELLOW)Stopping v1 stack...$(RESET)\n"
	@docker compose down

##— Combined

up: vexa-migrate v1-up ## Start everything: network → vexa → migrate → v1
	@printf "\n$(GREEN)✓ All services are up!$(RESET)\n\n"
	@printf "$(BLUE)URLs:$(RESET)\n"
	@printf "  Web app:    http://localhost:80\n"
	@printf "  API:        http://localhost:8085/swagger-ui.html\n"
	@printf "  Vexa API:   http://localhost:18056/docs\n"
	@printf "  Vexa Admin: http://localhost:18057/docs\n\n"

down: v1-down vexa-down ## Stop all services (v1 + Vexa)
	@printf "$(GREEN)✓ All services stopped$(RESET)\n"

build: v1-build ## Build v1 images
rebuild: down v1-build up ## Full rebuild: stop → build → start

logs: ## Tail v1 backend logs
	@docker compose logs -f backend

status: ## Show running containers for both stacks
	@printf "$(BLUE)=== v1 ===$(RESET)\n"
	@docker compose ps
	@printf "\n$(BLUE)=== Vexa ===$(RESET)\n"
	@cd $(VEXA_DIR) && docker compose ps

health: ## Quick connectivity check between backend and Vexa
	@printf "$(BLUE)Backend → Vexa admin-api:$(RESET)\n"
	@docker exec v1-backend-1 wget -q --server-response -O /dev/null \
		http://admin-api:8001/ 2>&1 | grep "HTTP/" \
		&& printf "$(GREEN)  ✓ admin-api reachable$(RESET)\n" \
		|| printf "$(YELLOW)  ✗ admin-api unreachable$(RESET)\n"
	@printf "$(BLUE)Backend → Vexa api-gateway:$(RESET)\n"
	@docker exec v1-backend-1 wget -q --server-response -O /dev/null \
		http://api-gateway:8000/ 2>&1 | grep "HTTP/" \
		&& printf "$(GREEN)  ✓ api-gateway reachable$(RESET)\n" \
		|| printf "$(YELLOW)  ✗ api-gateway unreachable$(RESET)\n"
