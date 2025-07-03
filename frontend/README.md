# Molexis Frontend

Next.js-based web application for molecular visualization and analysis.

## 🚀 Quick Start

```bash
# Install dependencies
make install

# Start development server
make dev

# Build for production
make build
```

## 📡 API Configuration

The frontend communicates with the Flask backend via environment variables:

```bash
# Copy environment template
make env

# Edit .env.local
FLASK_API_URL=http://localhost:8080
```

## 🛠️ Available Commands

```bash
make help     # Show all commands
make install  # Install Node.js dependencies
make dev      # Start development server (port 3000)
make build    # Build for production
make start    # Start production server
make lint     # Run ESLint
make format   # Format code with Prettier
make test     # Run tests
make clean    # Clean build artifacts
```

## 🏗️ Architecture

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: Radix UI
- **3D Visualization**: 3DMol.js + RDKit WASM

## 📁 Structure

```
frontend/
├── app/          # Next.js App Router pages
├── components/   # Reusable UI components
├── features/     # Feature-specific modules
├── lib/          # Utilities and API services
└── public/       # Static assets
```

## 📁 File Structure

```
frontend/
├── .gitignore         # Frontend-specific ignore patterns
├── .env.example       # Environment variable template
├── vercel.json        # Vercel deployment configuration
├── package.json       # Node.js dependencies and scripts
├── Makefile          # Build automation
├── next.config.ts    # Next.js configuration
├── tsconfig.json     # TypeScript configuration
├── app/              # Next.js App Router
├── components/       # Reusable React components
├── features/         # Feature-specific modules
├── lib/              # Utilities and API services
├── public/           # Static assets
└── types/            # TypeScript declarations
```
# Force redeploy Wed Jul  2 20:28:36 PDT 2025
