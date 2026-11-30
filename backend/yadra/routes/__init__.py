from flask import Blueprint, jsonify

from ..models import Category

from . import admin, analytics, auth, companies, moderation, reviews

meta = Blueprint("meta", __name__)


@meta.get("/categories")
def categories():
    return jsonify({"categories": [c.to_dict() for c in Category.query.order_by(Category.name).all()]})


@meta.get("/health")
def health():
    return jsonify({"status": "ok"})


BLUEPRINTS = [
    (meta, "/api"),
    (auth.bp, "/api/auth"),
    (companies.bp, "/api/companies"),
    (reviews.bp, "/api/reviews"),
    (moderation.bp, "/api/moderation"),
    (analytics.bp, "/api/analytics"),
    (admin.bp, "/api/admin"),
]
