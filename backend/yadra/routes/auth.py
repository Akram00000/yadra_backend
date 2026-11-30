from datetime import datetime

from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token, get_jwt
from marshmallow import ValidationError

from ..extensions import bcrypt, db
from ..models import utcnow, USER, Guest, RevokedToken, User
from ..schemas import ProfileSchema, RegisterSchema
from ..security import error, login_required

bp = Blueprint("auth", __name__)


def _session(user):
    return {"token": create_access_token(identity=user.id), "user": user.to_dict(private=True)}


@bp.post("/register")
def register():
    try:
        data = RegisterSchema().load(request.get_json() or {})
    except ValidationError as err:
        return error("Invalid input", 400, details=err.messages)
    email = data["email"].lower()
    if User.query.filter_by(email=email).first():
        return error("This email is already registered", 409, details={"email": ["Already registered"]})
    user = User(email=email, name=data["name"], phone=data.get("phone"), city=data.get("city"), role=USER,
                password=bcrypt.generate_password_hash(data["password"]).decode())
    db.session.add(user)
    db.session.commit()
    return jsonify(_session(user)), 201


@bp.post("/login")
def login():
    data = request.get_json() or {}
    email, password = (data.get("email") or "").lower().strip(), data.get("password") or ""
    if not email or not password:
        return error("Email and password are required")
    user = User.query.filter_by(email=email, is_hidden=False).first()
    if not user or not bcrypt.check_password_hash(user.password, password):
        return error("Invalid email or password", 401)
    if user.banned:
        return error("This account is banned", 403)
    user.last_login = utcnow()
    db.session.commit()
    return jsonify(_session(user))


@bp.post("/guest")
def guest():
    """Anonymous visitor identity, used for visit counts and suggestions."""
    g = Guest()
    db.session.add(g)
    db.session.commit()
    return jsonify({"token": create_access_token(identity=g.id), "guest_id": g.id}), 201


@bp.post("/logout")
@login_required()
def logout(user):
    db.session.add(RevokedToken(jti=get_jwt()["jti"]))
    db.session.commit()
    return jsonify({"message": "Signed out"})


@bp.get("/me")
@login_required()
def me(user):
    return jsonify({"user": user.to_dict(private=True)})


@bp.patch("/me")
@login_required()
def update_me(user):
    try:
        data = ProfileSchema().load(request.get_json() or {})
    except ValidationError as err:
        return error("Invalid input", 400, details=err.messages)
    if "password" in data:
        if not bcrypt.check_password_hash(user.password, data.pop("current_password", "") or ""):
            return error("Current password is incorrect", 400, details={"current_password": ["Incorrect"]})
        user.password = bcrypt.generate_password_hash(data.pop("password")).decode()
    data.pop("current_password", None)
    for key, value in data.items():
        setattr(user, key, value)
    db.session.commit()
    return jsonify({"user": user.to_dict(private=True)})


@bp.delete("/me")
@login_required()
def delete_me(user):
    user.is_hidden = True
    db.session.add(RevokedToken(jti=get_jwt()["jti"]))
    db.session.commit()
    return jsonify({"message": "Account deleted"})
