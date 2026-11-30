from flask import Blueprint, jsonify, request
from marshmallow import ValidationError

from ..extensions import db
from ..models import ADMIN, BRANCH_ADMIN, COMPANY_ADMIN, CRITERIA, USER, Branch, Company, Flag, Like, Response, Review
from ..schemas import ReviewSchema
from ..security import error, login_required
from ..services import serialize_review

bp = Blueprint("reviews", __name__)


def _review_or_none(review_id):
    review = db.session.get(Review, review_id)
    return review if review and not review.is_hidden else None


def _is_staff_of(user, review):
    if user.role == COMPANY_ADMIN:
        return user.company_id == review.company_id
    if user.role == BRANCH_ADMIN:
        return review.branch_id is not None and user.branch_id == review.branch_id
    return False


@bp.post("")
@login_required(USER, ADMIN)
def submit(user):
    try:
        data = ReviewSchema().load(request.get_json() or {})
    except ValidationError as err:
        return error("Invalid input", 400, details=err.messages)
    company = db.session.get(Company, data["company_id"])
    if not company or company.is_hidden:
        return error("Company not found", 404)
    branch_id = data.get("branch_id") or None
    if branch_id:
        branch = db.session.get(Branch, branch_id)
        if not branch or branch.is_hidden or branch.company_id != company.id:
            return error("This branch does not belong to the company", 400)
    if Review.query.filter_by(user_id=user.id, company_id=company.id, branch_id=branch_id, is_hidden=False).first():
        return error("You have already reviewed this company or branch", 409)
    rating = data["rating"]
    review = Review(user_id=user.id, company_id=company.id, branch_id=branch_id, title=data.get("title"),
                    description=data["content"].strip(), rating=rating["general_rating"],
                    tags=",".join(t.strip().lower() for t in data["tags"]), is_anonymous=data["is_anonymous"],
                    date_of_experience=data["date_of_experience"].isoformat() if data.get("date_of_experience") else None,
                    **{c: rating[c] for c in CRITERIA})
    db.session.add(review)
    db.session.commit()
    return jsonify({"review": serialize_review(review, user.id)}), 201


@bp.get("/mine")
@login_required()
def my_reviews(user):
    reviews = Review.query.filter_by(user_id=user.id, is_hidden=False).order_by(Review.created_at.desc()).all()
    return jsonify({"reviews": [serialize_review(r, user.id, include_company=True) for r in reviews]})


@bp.delete("/<review_id>")
@login_required()
def delete(user, review_id):
    review = _review_or_none(review_id)
    if not review:
        return error("Review not found", 404)
    if review.user_id != user.id and user.role != ADMIN:
        return error("You can only delete your own reviews", 403)
    review.is_hidden = True
    Response.query.filter_by(review_id=review.id).update({"is_hidden": True})
    db.session.commit()
    return jsonify({"message": "Review deleted"})


@bp.post("/<review_id>/like")
@login_required()
def toggle_like(user, review_id):
    review = _review_or_none(review_id)
    if not review:
        return error("Review not found", 404)
    if review.user_id == user.id:
        return error("You cannot like your own review", 400)
    existing = Like.query.filter_by(review_id=review.id, user_id=user.id).first()
    if existing:
        db.session.delete(existing)
    else:
        db.session.add(Like(review_id=review.id, user_id=user.id))
    db.session.commit()
    return jsonify({"liked": existing is None, "likes": Like.query.filter_by(review_id=review.id).count()})


@bp.post("/<review_id>/flag")
@login_required(ADMIN, COMPANY_ADMIN, BRANCH_ADMIN)
def flag(user, review_id):
    """Company staff can report a review on their company; the admin moderation queue decides."""
    review = _review_or_none(review_id)
    if not review:
        return error("Review not found", 404)
    if user.role != ADMIN and not _is_staff_of(user, review):
        return error("You can only flag reviews about your own company", 403)
    reason = ((request.get_json() or {}).get("reason") or "").strip()
    if not 10 <= len(reason) <= 500:
        return error("Explain the problem in 10 to 500 characters", 400, details={"reason": ["10-500 characters"]})
    existing = Flag.query.filter_by(review_id=review.id, user_id=user.id, status="pending").first()
    if existing:
        return error("You already flagged this review; it is waiting for moderation", 409)
    item = Flag(review_id=review.id, user_id=user.id, description=reason)
    db.session.add(item)
    db.session.commit()
    return jsonify({"flag": item.to_dict()}), 201


@bp.post("/<review_id>/responses")
@login_required()
def respond(user, review_id):
    review = _review_or_none(review_id)
    if not review:
        return error("Review not found", 404)
    if not (_is_staff_of(user, review) or user.id == review.user_id):
        return error("Only the company or the review's author can reply", 403)
    text = ((request.get_json() or {}).get("description") or "").strip()
    if not 2 <= len(text) <= 2000:
        return error("A reply must be 2 to 2000 characters", 400)
    resp = Response(review_id=review.id, user_id=user.id, description=text)
    db.session.add(resp)
    db.session.commit()
    return jsonify({"review": serialize_review(review, user.id)}), 201


@bp.delete("/responses/<response_id>")
@login_required()
def delete_response(user, response_id):
    resp = db.session.get(Response, response_id)
    if not resp or resp.is_hidden:
        return error("Reply not found", 404)
    if resp.user_id != user.id and user.role != ADMIN:
        return error("You can only delete your own replies", 403)
    resp.is_hidden = True
    db.session.commit()
    return jsonify({"message": "Reply deleted"})
