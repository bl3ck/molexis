#!/usr/bin/env python3

import os
import sys

# Add current directory to path
sys.path.insert(0, os.path.dirname(__file__))

if __name__ == "__main__":
    print("Starting Molexis Flask API...")
    
    try:
        from app import flask_app
        print("App imported successfully")
        
        port = int(os.environ.get("PORT", 8080))
        debug = os.environ.get("FLASK_ENV") == "development"
        
        print(f"Starting server on port {port}, debug={debug}")
        flask_app.run(host="0.0.0.0", port=port, debug=debug)
        
    except Exception as e:
        print(f"Error starting Flask app: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
