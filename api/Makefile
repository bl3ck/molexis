# Molexis Flask API - Production Makefile

.PHONY: help install run build deploy clean lint format check

help: ## Show available commands
	@echo "🧬 Molexis Flask API"
	@echo "==================="
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies
	poetry env use python3
	poetry install

run: ## Run Flask API locally
	.venv/bin/python app.py

build: ## Build Docker image
	docker build -t molexis-api .

deploy: ## Deploy to GCP Cloud Run
	gcloud builds submit --config cloudbuild.yaml

deploy-prod: ## Deploy with production settings
	@echo "🚀 Deploying to production..."
	@read -p "Enter SECRET_KEY: " secret_key; \
	gcloud builds submit --config cloudbuild.yaml \
		--substitutions=_SECRET_KEY="$$secret_key",_LOG_LEVEL="INFO",_MEMORY="2Gi"

lint: ## Run code linting
	.venv/bin/python -m flake8 app.py config.py
	.venv/bin/python -m mypy app.py --ignore-missing-imports

format: ## Format code
	.venv/bin/python -m black app.py config.py

check: lint ## Run quality checks
	@echo "✅ Code quality checks passed"

clean: ## Clean up
	rm -rf __pycache__/ .mypy_cache/ .pytest_cache/
	docker system prune -f

test-local: ## Test API locally (requires running server)
	@echo "Testing health endpoint..."
	curl -f http://localhost:8080/health || echo "❌ Health check failed"
	@echo "\nTesting analyze endpoint..."
	curl -f -X POST http://localhost:8080/analyze-molecule \
		-H "Content-Type: application/json" \
		-d '{"smiles": "CCO"}' || echo "❌ Analysis failed"
