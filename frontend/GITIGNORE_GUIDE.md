# 🔒 Molexis .gitignore Configuration

## 📂 Structure

### Root Level (`.gitignore`)
- **Purpose**: Coordinates the entire monorepo
- **Patterns**: OS files, editor files, deployment artifacts
- **Scope**: Project-wide patterns and directory-specific exclusions

### Frontend Level (`frontend/.gitignore`)
- **Purpose**: Next.js/React specific patterns
- **Patterns**: Node.js, Next.js build outputs, dependencies
- **Scope**: Frontend development artifacts only

## 🚫 Ignored Patterns

### Global (All Environments)
```
.DS_Store          # macOS system files
.vscode/           # VSCode settings
.idea/             # JetBrains IDE
*.log              # Log files
.env*              # Environment variables
```

### Frontend Specific
```
node_modules/      # Node.js dependencies
.next/             # Next.js build output
.turbo/            # Turbo build cache
.vercel/           # Vercel deployment
out/               # Next.js static export
dist/              # Build distributions
coverage/          # Test coverage reports
*.tsbuildinfo      # TypeScript build info
```

### Backend Specific
```
__pycache__/       # Python cache
*.pyc              # Python bytecode
.venv/             # Python virtual environment
.mypy_cache/       # MyPy type checker
.pytest_cache/     # Pytest cache
*.egg-info/        # Python package info
```

## ✅ Verification

The .gitignore configuration has been tested and verified:
- ✅ Development artifacts are properly ignored
- ✅ Environment files are excluded from tracking
- ✅ Build outputs don't clutter the repository
- ✅ OS and editor files are filtered out
- ✅ Both frontend and backend patterns work correctly

## 🔧 Maintenance

To check what files are being ignored:
```bash
# Check ignored files
git status --ignored

# Force add an ignored file (if needed)
git add -f filename

# Test gitignore patterns
git check-ignore filename
```
