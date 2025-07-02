# Molexis Frontend - Vercel Deployment

## 🚀 Deployment Setup

### Environment Variables

In your Vercel dashboard, add these environment variables:

```bash
# Production Backend API URL
FLASK_API_URL=https://your-backend-api.cloudrun.app

# Analytics Configuration
NEXT_PUBLIC_AMPLITUDE_API_KEY=ede34a7c7d219bdb037c6ca5c0d32aa9

# Optional: NextAuth configuration
NEXTAUTH_URL=https://your-domain.vercel.app
NEXTAUTH_SECRET=your-nextauth-secret
```

### Deployment Commands

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from frontend directory
cd frontend
vercel --prod

# Or link to existing project
vercel link
vercel --prod
```

### Project Settings

- **Framework Preset**: Next.js
- **Build Command**: `pnpm build`
- **Output Directory**: `.next`
- **Install Command**: `pnpm install`
- **Development Command**: `pnpm dev`

### Backend Configuration

Make sure your Flask backend (deployed separately) has CORS configured for your Vercel domain:

```python
# In your Flask app
CORS(app, origins=[
    "http://localhost:3000",           # Development
    "https://your-domain.vercel.app",  # Production
])
```

## 🔧 Local Development

```bash
# Install dependencies
make install

# Copy environment template
make env

# Start development server
make dev
```

### Analytics Integration

The frontend includes **Amplitude Analytics** with session replay for production environments:

- **Automatic Tracking**: Page views, clicks, and user interactions
- **Session Replay**: Full user session recordings (1% sample rate)
- **Production Only**: Analytics only loads in production builds
- **Configurable**: API key set via environment variable

**Environment Configuration:**
```bash
NEXT_PUBLIC_AMPLITUDE_API_KEY=ede34a7c7d219bdb037c6ca5c0d32aa9
```

**Features:**
- Automatic event tracking
- User session recording
- Remote configuration support
- Performance optimized loading
