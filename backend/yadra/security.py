"""Authentication helpers: current user lookup and role guards."""
from functools import wraps

from flask import jsonify
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request

from .extensions import db, jwt
from .models import Guest, RevokedToken, User


@jwt.token_in_blocklist_loader
def _is_revoked(_header, payload):
    return db.session.get(RevokedToken, payload["jti"]) is not None


def error(message, status=400, **extra):
    return jsonify({"error": message, **extra}), status


def current_identity():
    """(user, guest) for the request's optional bearer token."""
    try:
        verify_jwt_in_request(optional=True)
    except Exception:
        return None, None
    identity = get_jwt_identity()
    if not identity:
        return None, None
    user = db.session.get(User, identity)
    if user and not user.is_hidden and not user.banned:
        return user, None
    return None, db.session.get(Guest, identity)


def login_required(*roles):
    """Require a signed-in, non-banned user; optionally restrict to roles."""
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            user = db.session.get(User, get_jwt_identity())
            if not user or user.is_hidden:
                return error("Account not found", 401)
            if user.banned:
                return error("This account is banned", 403)
            if roles and user.role not in roles:
                return error("You do not have permission to do this", 403)
            return fn(user, *args, **kwargs)
        return wrapper
    return decorator
