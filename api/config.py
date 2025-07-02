# Molexis Flask API Configuration

import os


class Config:
    """Base configuration"""

    SECRET_KEY = os.environ.get("SECRET_KEY") or "dev-secret-key-change-in-production"
    DEBUG = False
    TESTING = False

    # CORS settings
    CORS_ORIGINS = ["*"]  # In production, specify your frontend domains

    # API rate limiting (if needed)
    RATELIMIT_STORAGE_URL = os.environ.get("REDIS_URL") or "memory://"

    # Logging
    LOG_LEVEL = os.environ.get("LOG_LEVEL") or "INFO"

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
