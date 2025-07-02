# Molexis Flask API

A comprehensive molecular analysis API built with Flask and RDKit for deployment on Google Cloud Run.

## 🚀 Quick Deployment

Deploy directly to GCP Cloud Run:

```bash
gcloud builds submit --config cloudbuild.yaml
```

## 🔧 Production Environment Variables

Use substitutions to override default values:

```bash
gcloud builds submit \
  --config cloudbuild.yaml \
  --substitutions=_SECRET_KEY="your-secure-secret-key",_LOG_LEVEL="INFO",_MEMORY="2Gi"
```

### Available Substitutions

| Variable | Default | Description |
|----------|---------|-------------|
| `_SERVICE_NAME` | `molexis-api` | Cloud Run service name |
| `_REGION` | `us-central1` | Deployment region |
| `_MEMORY` | `2Gi` | Memory allocation |
| `_CPU` | `1` | CPU allocation |
| `_MAX_INSTANCES` | `10` | Maximum instances |
| `_MIN_INSTANCES` | `0` | Minimum instances |
| `_SECRET_KEY` | `your-production-secret-key` | Flask secret key |
| `_LOG_LEVEL` | `INFO` | Logging level |

## � API Endpoints

- **GET /** - API documentation and info
- **GET /health** - Health check
- **POST /analyze-molecule** - Molecular analysis with RDKit

## � Local Development

```bash
poetry install
poetry run python app.py
```

## � Example Usage

```bash
# Health check
curl https://your-service-url/health

# Molecular analysis
curl -X POST https://your-service-url/analyze-molecule \
  -H "Content-Type: application/json" \
  -d '{"smiles": "CCO"}'
```
