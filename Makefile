.PHONY: help build init-network swaggo run-lms run-web up up-dev up-maintain clean
.DEFAULT_GOAL := help

help:
	@echo "Available commands:"
	@echo "  make build        - Save docker images to production"
	@echo "  make init-network - Create mtc_lms_network if not exists"
	@echo "  make swaggo       - Generate swagger documentation"
	@echo "  make run-lms      - Init env variables and runs server app"
	@echo "  make run-web      - Run web app"
	@echo "  make up           - Run Docker Compose Prod"
	@echo "  make up-dev       - Run Docker Compose Dev"
	@echo "  make up-maintain  - Run Docker Compose Maintain"
	@echo "  make clean        - Stop and clean containers"



init-network:
	@docker network create mtc_lms_network 2>/dev/null || true
	@if [ -z "$$(docker network list --format '{{.Name}}' | grep -x 'mtc_lms_network')" ]; then \
		echo "ERROR: Network 'mtc_lms_network' is not found!"; \
		exit 1; \
	fi



build:
	RestApiV := 1.0.0
	AdminSeedV := 1.0.0
	WebClientV := 1.0.0
	REGISTRY := hse-mtc

	docker build -t $(REGISTRY)/rest-api:$(REST_API_V) -f ./backend/Dockerfile.rest-api ./backend || (echo "[ERROR] Failed to build rest-api"; exit 1)
	docker build -t $(REGISTRY)/admin-seed:$(ADMIN_SEED_V) -f ./backend/Dockerfile.admin-seed ./backend || (echo "[ERROR] Failed to build admin-seed"; exit 1)
	docker build -t $(REGISTRY)/web-client:$(WEB_CLIENT_V) --build-arg NODE_ENV=production -f ./frontend/Dockerfile ./frontend || (echo "[ERROR] Failed to build web-client"; exit 1)

	docker save -o $(REGISTRY)-lib \
		$(REGISTRY)/rest-api:$(REST_API_V) \
		$(REGISTRY)/admin-seed:$(ADMIN_SEED_V) \
		$(REGISTRY)/web-client:$(WEB_CLIENT_V) \
		postgres:17-alpine \
		dpage/pgadmin4:8.12 || \
		(echo "[ERROR] Failed to save images"; exit 1)

	@echo "Done. Output $(REGISTRY)-lib"
	@echo "Use: docker load -i $(REGISTRY)-lib"




setup-env:
	@export $$(grep -v '^#' .env/rest-api.env | sed 's/^"//;s/"$$//' | xargs)



up: init-network
	@docker compose --profile prod up -d --build



up-dev: init-network
	@docker compose --profile dev up -d --build



swaggo:
	@swag init --parseDependency --parseInternal -g backend/cmd/rest/setup/swagger.go --output backend/cmd/rest/docs



run-lms: setup-env
	@cd backend && go run ./cmd/rest/main.go



run-web:
	@cd frontend && npm run dev



up-maintain: init-network
	@docker compose --profile maintain up -d --build



clean:
	@docker compose --profile "*" stop
	@docker network rm mtc_lms_network 2>/dev/null || echo "Could not remove network or already removed"


