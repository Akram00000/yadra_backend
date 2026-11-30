"""Configuration from environment variables. Defaults give a self-contained SQLite demo."""
import os
import secrets
from datetime import timedelta
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
# Values from a .env file at the repository root or in backend/ (real environment variables win).
load_dotenv(BASE_DIR.parent / ".env")
load_dotenv(BASE_DIR / ".env")


class Config:
    SQLALCHEMY_DATABASE_URI = os.environ.get("DATABASE_URL", f"sqlite:///{BASE_DIR / 'yadra.db'}")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    # A random key per process is safe for a demo; set JWT_SECRET_KEY in production so tokens survive restarts.
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY") or secrets.token_hex(32)
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=7)
    # Folder with the built React app (frontend/dist), served at "/".
    FRONTEND_DIST = os.environ.get("FRONTEND_DIST", str(BASE_DIR.parent / "frontend" / "dist"))
    # The admin dashboard (dashboard/dist), served at "/dashboard".
    DASHBOARD_DIST = os.environ.get("DASHBOARD_DIST", str(BASE_DIR.parent / "dashboard" / "dist"))
    # Seed demo data on first start when the database is empty.
    SEED_DEMO_DATA = os.environ.get("SEED_DEMO_DATA", "1") == "1"
    CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "*")


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite://"
    SEED_DEMO_DATA = True
