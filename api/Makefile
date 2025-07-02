# Molexis Flask API Makefile
# Python Flask backend with RDKit

.PHONY: help install dev run build deploy clean lint format test check env

# Default target
help:
	@echo "Molexis API (Flask + RDKit)"
	@echo "Available targets:"
	@echo "  install  - Install dependencies with Poetry"
	@echo "  dev      - Start development server"
	@echo "  run      - Run Flask API locally"
	@echo "  build    - Build Docker image"
	@echo "  deploy   - Deploy to GCP Cloud Run"
	@echo "  lint     - Run code linting"
	@echo "  format   - Format code with Black"
	@echo "  test     - Run tests"
	@echo "  check    - Run quality checks"
	@echo "  clean    - Clean build artifacts"
	@echo "  env      - Set up environment variables"

# Install dependencies
install:
	@echo "Installing backend dependencies with pip..."
	python3 -m pip install flask flask-cors requests rdkit numpy gunicorn

# Development server (alias for run)
dev: run

# Run Flask API locally
run:
	@echo "Starting Flask development server..."
	python3 app.py

# Build Docker image
build:
	@echo "Building Docker image..."
	docker build -t molexis-api .

# Deploy to GCP Cloud Run
deploy:
	@echo "Deploying to GCP Cloud Run..."
	gcloud builds submit --config cloudbuild.yaml

# Deploy with production settings
deploy-prod:
	@echo "🚀 Deploying to production..."
	@read -p "Enter SECRET_KEY: " secret_key; \
	gcloud builds submit --config cloudbuild.yaml \
		--substitutions=_SECRET_KEY="$$secret_key",_LOG_LEVEL="INFO",_MEMORY="2Gi"

# Code linting
lint:
	@echo "Running code linting..."
	poetry run flake8 app.py config.py utils/
	poetry run mypy app.py --ignore-missing-imports

# Code formatting
format:
	@echo "Formatting code with Black..."
	poetry run black app.py config.py utils/

# Run tests
test:
	@echo "Running backend tests..."
	poetry run pytest

# Quality checks
check: lint
	@echo "✅ Code quality checks passed"

# Clean build artifacts
clean:
	@echo "Cleaning backend build artifacts..."
	rm -rf __pycache__/ .mypy_cache/ .pytest_cache/
	rm -rf .venv/
	docker system prune -f

# Environment setup
env:
	@echo "Setting up environment variables..."
	@if [ ! -f .env ]; then \
		cp .env.example .env; \
		echo "Created .env from template"; \
	else \
		echo ".env already exists"; \
	fi

# Test API locally (requires running server)
test-local:
	@echo "Testing health endpoint..."
	curl -f http://localhost:8080/health || echo "❌ Health check failed"
	@echo "\nTesting analyze endpoint..."
	curl -f -X POST http://localhost:8080/analyze-molecule \
		-H "Content-Type: application/json" \
		-d '{"smiles": "CCO"}' || echo "❌ Analysis failed"
