# 🧬 Molexis

**Molecular Intelligence Made Simple**

Molexis is a modern web platform for molecular informatics that provides instant access to comprehensive chemical data, interactive 3D visualization, and powerful analysis tools. Built for researchers, scientists, and chemistry professionals who need fast, reliable molecular information.

![Molexis Homepage](https://img.shields.io/badge/status-production%20ready-green?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-15.3.4-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)
![Python](https://img.shields.io/badge/Python-Flask-green?style=for-the-badge&logo=python)

## ✨ Features

### 🔍 **Molecular Search**
- Search compounds by name, SMILES, InChI, or PubChem CID
- Real-time search suggestions and validation
- Direct PubChem database integration

### 👁️ **3D Visualization**
- Interactive molecular structures with 3DMol.js
- Multiple rendering styles (stick, ball-and-stick, surface, cartoon)
- Real-time rotation, zoom, and structure manipulation
- High-quality molecular graphics

### 📊 **Property Analysis**
- Comprehensive molecular descriptors
- Physicochemical properties (MW, LogP, TPSA, etc.)
- Experimental and computed data
- Chemical identifiers and classification

### ⬇️ **Data Export**
- Export molecular data as CSV
- Structured data output for research workflows
- Chemical identifiers and property tables

### ⚛️ **Advanced Features**
- Structure comparison and similarity analysis
- Molecular fingerprint analysis
- Real-time property calculations
- Responsive design for all devices

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and **pnpm**
- **Python** 3.8+ and **pip**
- **Git**

### Quick Start

1. **Clone Repository**
   ```bash
   git clone <repository-url>
   cd molexis
   ```

2. **Setup Environment Variables**
   ```bash
   # Frontend environment
   cd frontend && make env
   
   # Backend environment  
   cd ../api && make env
   cd ..
   ```

3. **Install Dependencies**
   ```bash
   # Install all dependencies
   make install
   
   # Or install separately:
   cd frontend && make install  # Install Node.js dependencies
   cd ../api && make install    # Install Python dependencies
   ```

4. **Start Development**
   ```bash
   # Start both services simultaneously
   make dev
   
   # Or start them separately:
   make frontend  # Frontend on http://localhost:3000
   make backend   # Backend on http://localhost:8080
   ```

4. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8080

### Individual Service Commands

**Frontend (Next.js):**
```bash
cd frontend
make help     # Show all available commands
make dev      # Start development server
make build    # Build for production
make test     # Run tests
make clean    # Clean build artifacts
```

**Backend (Flask + RDKit):**
```bash
cd api
make help     # Show all available commands
make dev      # Start development server
make test     # Run tests
make deploy   # Deploy to cloud
make clean    # Clean build artifacts
```

## 🏗️ Architecture

### Project Structure
```
molexis/
├── frontend/          # Next.js Frontend
│   ├── app/          # Next.js App Router
│   ├── components/   # Reusable UI components
│   ├── features/     # Feature-specific components
│   ├── lib/          # Utilities and services
│   ├── public/       # Static assets
│   └── package.json  # Frontend dependencies
└── api/              # Flask Backend
    ├── app.py        # Flask API server
    ├── utils/        # Backend utilities
    └── pyproject.toml # Backend dependencies
```

### Frontend (Next.js + TypeScript)
```
frontend/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Homepage
│   ├── layout.tsx         # Root layout
│   ├── providers.tsx      # Context providers
│   └── substance/[name]/  # Dynamic substance pages
├── components/            # Reusable UI components
│   ├── ui/               # Shadcn/ui components
│   ├── sections/         # Homepage sections
│   ├── header.tsx        # Navigation header
│   └── footer.tsx        # Site footer
├── features/             # Feature-specific components
│   ├── substance-search/ # Search functionality
│   ├── substance-display/# Compound display
│   ├── molecular-structure/ # 2D structures
│   └── sdf3d-structure/  # 3D visualization
└── lib/                  # Utilities and services
    ├── api/             # API service layer
    ├── utils.ts         # General utilities
    └── csv-export.ts    # Data export functions
```

### Backend (Flask + Python + RDKit)
```
api/
├── app.py              # Main Flask application
├── utils/              # Backend utilities
│   └── resolver.py     # Molecule resolution and analysis
├── pyproject.toml      # Python dependencies
└── Dockerfile          # Container configuration
```

### Key Technologies

**Frontend Stack:**
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript with strict mode
- **Styling**: Tailwind CSS with custom theme
- **UI Components**: Radix UI primitives
- **3D Visualization**: 3DMol.js, RDKit WASM
- **Build Tool**: Turbo for fast builds

**Backend Stack:**
- **Framework**: Flask with Python 3.8+
- **Chemistry**: RDKit for molecular analysis
- **Dependency Management**: Poetry
- **Deployment**: Docker + GCP Cloud Run
- **API Design**: RESTful with JSON responses

**Architecture:**
- **Microservices**: Independent frontend and backend
- **Communication**: HTTP API calls
- **Environment**: Separate configuration per service
- **Build System**: Make-based automation

## 🛠️ Development

### Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd molexis

# Start the Flask backend
cd api
python -m pip install -e .
python app.py

# In a new terminal, start the frontend
cd frontend
pnpm install
pnpm dev
```

### Available Scripts

**Frontend (run from `/frontend`):**
```bash
pnpm dev              # Start Next.js development server
pnpm build            # Build for production
pnpm start            # Start production server
pnpm lint             # Run ESLint
pnpm format           # Format code with Prettier
```

**Backend (run from `/api`):**
```bash
python app.py         # Start Flask development server
python -m pytest     # Run backend tests
```

### Environment Setup

**Frontend:**
- Node.js 18+ and pnpm
- Environment variables in `/frontend/.env.local`

**Backend:**
- Python 3.8+ with pip/poetry
- RDKit library (automatically installed)
- Environment variables in `/api/.env`

### Code Style

- **TypeScript** with strict mode enabled
- **ESLint** with Next.js configuration
- **Prettier** for code formatting
- **Tailwind CSS** for styling
- **Python** with Black formatting and type hints

## 📁 Project Structure

```
molexis/
├── api/              # Flask Backend
│   ├── app.py       # Main Flask application
│   ├── utils/       # Backend utilities and resolvers
│   ├── pyproject.toml # Python dependencies
│   └── Dockerfile   # Container configuration
├── frontend/        # Next.js Frontend
│   ├── app/        # Next.js App Router
│   ├── components/ # React components
│   ├── features/   # Feature modules
│   ├── lib/        # Utilities and services
│   ├── public/     # Static assets
│   └── package.json # Node.js dependencies
├── README.md       # Project documentation
└── .gitignore      # Git ignore patterns
```
├── 📱 Frontend (Next.js)
│   ├── app/                 # App Router pages
│   ├── components/          # UI components
│   ├── features/           # Feature modules
│   ├── lib/                # Utilities & APIs
│   ├── hooks/              # Custom React hooks
│   ├── context/            # React context
│   └── public/             # Static assets
├── 🐍 Backend (Flask)
│   └── api/                # Python API
├── 📦 Configuration
│   ├── package.json        # Node dependencies
│   ├── requirements.txt    # Python dependencies
│   ├── tsconfig.json       # TypeScript config
│   ├── tailwind.config.js  # Tailwind config
│   └── next.config.ts      # Next.js config
└── 📚 Documentation
    └── README.md           # This file
```

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file for local development:

```env
# Optional: Add any API keys or configuration
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

### Tailwind CSS

The project uses Tailwind CSS v4 with custom color tokens:

- `mblue`: Primary brand color (#01356b)
- Dark theme with custom card backgrounds
- Responsive design tokens

## 🚀 Deployment

### Production Build

```bash
pnpm build
pnpm start
```

### Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/molexis)

### Deploy to Other Platforms

The application can be deployed to any platform that supports:
- Node.js 18+ for the frontend
- Python 3.8+ for the backend API

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Use proper type definitions
- Write meaningful commit messages
- Ensure all tests pass before submitting PR
- Follow the existing code style

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **PubChem** for comprehensive chemical database access
- **3DMol.js** for molecular visualization capabilities
- **RDKit** for chemical informatics tools
- **Next.js** and **React** for the modern web framework
- **Tailwind CSS** for utility-first styling

## 📞 Support

- 📧 Email: support@molexis.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/molexis/issues)
- 📖 Documentation: [Wiki](https://github.com/yourusername/molexis/wiki)

---

**Built with ❤️ for the scientific community**
