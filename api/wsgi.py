"""
WSGI entry point for the Molexis API.
This file provides a clear entry point for Gunicorn to load the Flask application.
"""

from app import app as application

# Make the application available at the root for Gunicorn
if __name__ == "__main__":
    application.run()
