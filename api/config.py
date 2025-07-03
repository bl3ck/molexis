# Molexis API Configuration

import os

# Service info
SERVICE_NAME = "molexis-api"
VERSION = "1.0.0"

# Environment
IS_PRODUCTION = os.environ.get("FLASK_ENV") == "production" or os.environ.get("PORT") is not None
DEBUG = not IS_PRODUCTION

# CORS origins - Allow all origins for now to fix 403 issues
CORS_ORIGINS = [
    "https://www.molexis.xyz", 
    "https://molexis.xyz",
    "https://molexis-frontend-528469719453.us-central1.run.app",
    "http://localhost:3000", 
    "http://localhost:3001",
    "*"  # Allow all origins
]

# Server settings
PORT = int(os.environ.get("PORT", 8080))
HOST = "0.0.0.0"

# Legacy config class (if needed)
class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY") or "dev-secret-key"
    DEBUG = DEBUG

    # Flask settings
    JSON_SORT_KEYS = False
    JSONIFY_PRETTYPRINT_REGULAR = True

    @staticmethod
    def init_app(app):
        """Initialize application with this config"""
        pass


class DevelopmentConfig(Config):
    """Development configuration"""

    DEBUG = True
    LOG_LEVEL = "DEBUG"


class ProductionConfig(Config):
    """Production configuration"""

    DEBUG = False
    SECRET_KEY = os.environ.get("SECRET_KEY")
    if not SECRET_KEY:
        # In production with Cloud Build substitutions, this should be set
        import sys

        print("WARNING: No SECRET_KEY set for production environment", file=sys.stderr)
        SECRET_KEY = "production-fallback-key-please-set-proper-secret"

    @staticmethod
    def init_app(app):
        """Initialize production app"""
        Config.init_app(app)

        # Log to stderr in production
        import logging
        from logging import StreamHandler

        handler = StreamHandler()
        handler.setLevel(logging.INFO)
        app.logger.addHandler(handler)


class TestingConfig(Config):
    """Testing configuration"""

    TESTING = True
    DEBUG = True


# Configuration dictionary
config = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "testing": TestingConfig,
    "default": DevelopmentConfig,
}
