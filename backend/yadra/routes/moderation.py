from flask import Blueprint, jsonify, request

from ..extensions import db
from ..models import ADMIN, Flag, Response, Review, User
from ..security import error, login_required
from ..services import serialize_review

bp = Blueprint("moderation", __name__)


@bp.get("/flags")
@login_required(ADMIN)
def list_flags(user):
    status = request.args.get("status", "pending")
    flags = Flag.query.filter_by(status=status).order_by(Flag.flagged_at.desc()).all()
    items = []
    for f in flags:
        review = db.session.get(Review, f.review_id)
        reporter = db.session.get(User, f.user_id)
        items.append(dict(f.to_dict(), reporter=reporter.to_dict() if reporter else None,
                          review=serialize_review(review, include_company=True) if review else None))
    return jsonify({"flags": items})


@bp.post("/flags/<flag_id>/decision")
@login_required(ADMIN)
def decide_flag(user, flag_id):
    item = db.session.get(Flag, flag_id)
    if not item or item.status != "pending":
        return error("Flag not found or already decided", 404)
    uphold = bool((request.get_json() or {}).get("uphold"))
    item.status = "upheld" if uphold else "dismissed"
    if uphold:
        review = db.session.get(Review, item.review_id)
        if review:
            review.is_hidden = True
            Response.query.filter_by(review_id=review.id).update({"is_hidden": True})
        # Other pending flags on the same review are settled by this decision.
        Flag.query.filter(Flag.review_id == item.review_id, Flag.id != item.id,
                          Flag.status == "pending").update({"status": "upheld"})
    db.session.commit()
    return jsonify({"flag": item.to_dict()})


@bp.get("/users")
@login_required(ADMIN)
def list_users(user):
    q = User.query.filter_by(is_hidden=False)
    if (term := (request.args.get("q") or "").strip()):
        q = q.filter(User.name.ilike(f"%{term}%") | User.email.ilike(f"%{term}%"))
    if request.args.get("banned") == "1":
        q = q.filter_by(banned=True)
    users = q.order_by(User.created_at.desc()).limit(200).all()
    return jsonify({"users": [dict(u.to_dict(private=True),
                                   review_count=Review.query.filter_by(user_id=u.id, is_hidden=False).count())
                              for u in users]})


@bp.post("/users/<user_id>/ban")
@login_required(ADMIN)
def set_ban(user, user_id):
    target = db.session.get(User, user_id)
    if not target or target.is_hidden:
        return error("User not found", 404)
    if target.role == ADMIN:
        return error("Administrators cannot be banned", 400)
    target.banned = bool((request.get_json() or {}).get("banned", True))
    db.session.commit()
    return jsonify({"user": target.to_dict(private=True)})
