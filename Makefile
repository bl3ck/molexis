# Molexis Root Makefile
# Coordinates both frontend and backend services

.PHONY: help install dev build test clean frontend backend

# Default target
help:
	@echo "Molexis - Molecular Intelligence Platform"
	@echo "========================================="
	@echo "Available targets:"
	@echo "  install   - Install all dependencies"
	@echo "  dev       - Start both services in development mode"
	@echo "  frontend  - Start only frontend service"
	@echo "  backend   - Start only backend service"
	@echo "  build     - Build frontend for production"
	@echo "  test      - Run all tests"
	@echo "  clean     - Clean all build artifacts"
	@echo ""
	@echo "Individual service commands:"
	@echo "  cd frontend && make help"
	@echo "  cd api && make help"

# Install all dependencies
install:
	@echo "Installing all dependencies..."
	@cd frontend && make install
	@cd api && make install

# Start both services in development mode
dev:
	@echo "Starting both frontend and backend..."
	@cd frontend && npx concurrently "cd ../api && make dev" "make dev"

# Start frontend service
frontend:
	@cd frontend && make dev

# Start backend service  
backend:
	@cd api && make dev

# Build for production
build:
	@echo "Building frontend for production..."
	@cd frontend && make build

# Run all tests
test:
	@echo "Running all tests..."
	@cd frontend && make test
	@cd api && make test

# Clean all build artifacts
clean:
	@echo "Cleaning all build artifacts..."
	@cd frontend && make clean
	@cd api && make clean

# Setup environment files
env:
	@echo "Setting up environment files..."
	@cd frontend && make env
	@cd api && make env
