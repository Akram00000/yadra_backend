"""Yadra: multi-criteria company reviews with community moderation."""
from pathlib import Path

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from flask_jwt_extended.exceptions import JWTExtendedException
from jwt.exceptions import PyJWTError
from werkzeug.exceptions import HTTPException

from .config import Config
from .extensions import bcrypt, db, jwt


def create_app(config=Config):
    app = Flask(__name__, static_folder=None)
    app.config.from_object(config)
    CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})
    db.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)

    from . import security  # noqa: F401  registers the token blocklist loader
    from .routes import BLUEPRINTS
    for blueprint, prefix in BLUEPRINTS:
        app.register_blueprint(blueprint, url_prefix=prefix)

    @jwt.unauthorized_loader
    @jwt.invalid_token_loader
    def _missing(reason):
        return jsonify({"error": "Please sign in", "detail": reason}), 401

    @jwt.expired_token_loader
    @jwt.revoked_token_loader
    def _expired(_header, _payload):
        return jsonify({"error": "Your session has expired, please sign in again"}), 401

    @app.errorhandler(HTTPException)
    def _http(e):
        if not _is_api():
            return e
        return jsonify({"error": e.description}), e.code

    @app.errorhandler(JWTExtendedException)
    @app.errorhandler(PyJWTError)
    def _jwt(e):
        return jsonify({"error": "Please sign in", "detail": str(e)}), 401

    dist = Path(app.config["FRONTEND_DIST"])
    dash = Path(app.config["DASHBOARD_DIST"])

    def spa(folder, path, name):
        if not (folder / "index.html").exists():
            return (f"The {name} is not built. Run `npm install && npm run build` in {name}/, "
                    "or use its Vite dev server (npm run dev)."), 200
        if path and (folder / path).is_file():
            return send_from_directory(folder, path)
        return send_from_directory(folder, "index.html")

    @app.get("/dashboard", defaults={"path": ""})
    @app.get("/dashboard/", defaults={"path": ""})
    @app.get("/dashboard/<path:path>")
    def dashboard(path):
        return spa(dash, path, "dashboard")

    @app.get("/", defaults={"path": ""})
    @app.get("/<path:path>")
    def frontend(path):
        if path.startswith("api/"):
            return jsonify({"error": "Not found"}), 404
        return spa(dist, path, "frontend")

    with app.app_context():
        db.create_all()
        if app.config["SEED_DEMO_DATA"]:
            from .seed import seed_if_empty
            seed_if_empty()
    return app


def _is_api():
    from flask import request
    return request.path.startswith("/api/")
