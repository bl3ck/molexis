# Molexis Frontend Makefile
# Next.js application

.PHONY: help install dev build start lint format test clean type-check

# Default target
help:
	@echo "Molexis Frontend (Next.js)"
	@echo "Available targets:"
	@echo "  install     - Install dependencies"
	@echo "  dev         - Start development server"
	@echo "  build       - Build for production"
	@echo "  start       - Start production server"
	@echo "  lint        - Run ESLint"
	@echo "  format      - Format code with Prettier"
	@echo "  type-check  - Run TypeScript type checking"
	@echo "  test        - Run tests"
	@echo "  clean       - Clean build artifacts and dependencies"

# Install dependencies
install:
	@echo "Installing frontend dependencies..."
	pnpm install

# Development server
dev:
	@echo "Starting Next.js development server..."
	pnpm run dev

# Production build
build:
	@echo "Building frontend for production..."
	pnpm run build

# Start production server
start:
	@echo "Starting production server..."
	pnpm run start

# Linting
lint:
	@echo "Running ESLint..."
	pnpm run lint

# Code formatting
format:
	@echo "Formatting code with Prettier..."
	pnpm run format

# Type checking
type-check:
	@echo "Running TypeScript type checking..."
	pnpm run type-check

# Run tests
test:
	@echo "Running frontend tests..."
	@echo "Tests not configured yet"

# Clean build artifacts and dependencies
clean:
	@echo "Cleaning frontend build artifacts..."
	pnpm run clean

# Environment setup
env:
	@echo "Setting up environment variables..."
	@if [ ! -f .env.local ]; then \
		cp .env.example .env.local; \
		echo "Created .env.local from template"; \
	else \
		echo ".env.local already exists"; \
	fi
