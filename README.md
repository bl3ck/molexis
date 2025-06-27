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

- **Node.js** 18+ 
- **Python** 3.8+
- **pnpm** (recommended) or npm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/molexis.git
   cd molexis
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Start development server**
   ```bash
   pnpm dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3001](http://localhost:3001)

The application runs both Next.js frontend (port 3001) and Flask API backend (port 5328) concurrently.

## 🏗️ Architecture

### Frontend (Next.js + TypeScript)
```
app/                    # Next.js App Router
├── page.tsx           # Homepage
├── layout.tsx         # Root layout
├── providers.tsx      # Context providers
└── substance/[name]/  # Dynamic substance pages

components/            # Reusable UI components
├── ui/               # Shadcn/ui components
├── sections/         # Homepage sections
├── header.tsx        # Navigation header
└── footer.tsx        # Site footer

features/             # Feature-specific components
├── substance-search/ # Search functionality
├── substance-display/# Compound display
├── molecular-structure/ # 2D structures
└── sdf3d-structure/  # 3D visualization

lib/                  # Utilities and services
├── api/             # API service layer
├── utils.ts         # General utilities
└── csv-export.ts    # Data export functions
```

### Backend (Flask + Python)
```
api/
└── index.py         # Flask API server
```

### Key Technologies

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **3D Visualization**: 3DMol.js, RDKit
- **Chemical Data**: PubChem API, PubChemPy
- **Backend**: Flask, Python
- **UI Components**: Radix UI, Lucide Icons
- **Styling**: Tailwind CSS with custom theme

## 🛠️ Development

### Available Scripts

```bash
# Development
pnpm dev              # Start both frontend and backend
pnpm next-dev         # Start only Next.js frontend
pnpm flask-dev        # Start only Flask backend

# Build and Production
pnpm build            # Build for production
pnpm start            # Start production server
pnpm lint             # Run ESLint
pnpm format           # Format code with Prettier

# Utilities
pnpm clean            # Clean all dependencies and build files
```

### Environment Setup

The project automatically sets up a Python virtual environment and installs dependencies via the `postinstall` script.

### Code Style

- **TypeScript** with strict mode enabled
- **ESLint** with Next.js configuration
- **Prettier** for code formatting
- **Tailwind CSS** for styling

## 📁 Project Structure

```
molexis/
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
