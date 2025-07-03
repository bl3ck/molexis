#!/bin/bash

# Molexis API Start Script
# Optimized for Cloud Run deployment

set -e

echo "Starting Molexis API..."
echo "Memory info:"
cat /proc/meminfo | grep MemTotal
echo "CPU info:"
nproc

# Set memory optimization environment variables
export MALLOC_ARENA_MAX=2
export MALLOC_MMAP_THRESHOLD_=131072
export MALLOC_TRIM_THRESHOLD_=131072
export MALLOC_TOP_PAD_=131072
export MALLOC_MMAP_MAX_=65536

# Set Python memory optimizations
export PYTHONUNBUFFERED=1
export PYTHONDONTWRITEBYTECODE=1
export PYTHONHASHSEED=random

echo "Environment variables set for memory optimization"

# Start the application with gunicorn
exec gunicorn app:app \
    --bind 0.0.0.0:8080 \
    --workers 1 \
    --threads 4 \
    --timeout 120 \
    --worker-class gthread \
    --max-requests 500 \
    --max-requests-jitter 50 \
    --worker-tmp-dir /dev/shm \
    --log-level info \
    --access-logfile - \
    --error-logfile - \
    --preload
