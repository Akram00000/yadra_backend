import secrets
import string

from flask import Blueprint, jsonify, request
from marshmallow import ValidationError

from ..extensions import bcrypt, db
from ..models import (ADMIN, BRANCH_ADMIN, COMPANY_ADMIN, Branch, Category, Company, CompanyRegistration,
                      CompanyVisit, Review, User)
from ..schemas import BranchSchema, CompanyEditSchema, CompanyRegistrationSchema
from ..security import current_identity, error, login_required
from ..services import (company_card, rating_summary, ratings_by_company, response_stats, serialize_review,
                        suggestions_for, visible_reviews)

bp = Blueprint("companies", __name__)


def generate_password(length=12):
    """Random password with at least one upper, lower, digit and symbol."""
    pools = [string.ascii_uppercase, string.ascii_lowercase, string.digits, "!@#$%^&*-_=+"]
    chars = [secrets.choice(p) for p in pools] + [secrets.choice("".join(pools)) for _ in range(length - 4)]
    secrets.SystemRandom().shuffle(chars)
    return "".join(chars)


def _company_or_404(company_id):
    company = db.session.get(Company, company_id)
    return company if company and not company.is_hidden else None


def _can_manage(user, company_id):
    return user.role == ADMIN or (user.role == COMPANY_ADMIN and user.company_id == company_id)


@bp.get("")
def list_companies():
    q = Company.query.filter_by(is_hidden=False)
    if (term := (request.args.get("q") or "").strip()):
        q = q.filter(Company.name.ilike(f"%{term}%") | Company.description.ilike(f"%{term}%"))
    if (category := request.args.get("category", type=int)):
        q = q.filter_by(category=category)
    if request.args.get("verified") == "1":
        q = q.filter_by(verified=True)
    ratings = ratings_by_company()
    categories = {c.id: c.name for c in Category.query.all()}
    items = [company_card(c, ratings, categories) for c in q.all()]
    sort = request.args.get("sort", "rating")
    if sort == "rating":
        items.sort(key=lambda c: (c["rating"] or 0, c["review_count"]), reverse=True)
    elif sort == "reviews":
        items.sort(key=lambda c: c["review_count"], reverse=True)
    elif sort == "name":
        items.sort(key=lambda c: c["name"].lower())
    elif sort == "popular":
        items.sort(key=lambda c: c["visits"], reverse=True)
    return jsonify({"companies": items})


@bp.get("/<company_id>")
def get_company(company_id):
    company = _company_or_404(company_id)
    if not company:
        return error("Company not found", 404)
    user, guest = current_identity()
    # Count a visit unless the company's own staff is looking at it.
    if guest or (user and not (user.role == ADMIN or user.company_id == company.id)):
        company.visits += 1
        exists = CompanyVisit.query.filter_by(company_id=company.id, user_id=user.id if user else None,
                                              guest_id=guest.id if guest else None).first()
        if not exists:
            db.session.add(CompanyVisit(company_id=company.id, user_id=user.id if user else None,
                                        guest_id=guest.id if guest else None))
        db.session.commit()
    reviews = visible_reviews(company_id=company.id).all()
    data = company_card(company)
    category = db.session.get(Category, company.category) if company.category else None
    data.update({
        "category_name": category.name if category else None,
        "summary": rating_summary(reviews),
        "responses": response_stats(reviews),
        "branches": [dict(b.to_dict(), summary=rating_summary(visible_reviews(branch_id=b.id)))
                     for b in Branch.query.filter_by(company_id=company.id, is_hidden=False).all()],
        "can_manage": bool(user and _can_manage(user, company.id)),
    })
    return jsonify({"company": data})


@bp.get("/<company_id>/reviews")
def company_reviews(company_id):
    company = _company_or_404(company_id)
    if not company:
        return error("Company not found", 404)
    user, _ = current_identity()
    q = visible_reviews(company_id=company.id)
    if (branch_id := request.args.get("branch_id")):
        q = q.filter_by(branch_id=branch_id)
    if (stars := request.args.get("stars", type=int)):
        q = q.filter(Review.rating >= stars - 0.5, Review.rating < stars + 0.5)
    sort = request.args.get("sort", "recent")
    order = {"recent": Review.created_at.desc(), "highest": Review.rating.desc(),
             "lowest": Review.rating.asc()}.get(sort, Review.created_at.desc())
    items = [serialize_review(r, user.id if user else None) for r in q.order_by(order).all()]
    if sort == "helpful":
        items.sort(key=lambda r: r["likes"], reverse=True)
    return jsonify({"reviews": items})


@bp.get("/<company_id>/suggestions")
def company_suggestions(company_id):
    if not _company_or_404(company_id):
        return error("Company not found", 404)
    return jsonify({"companies": suggestions_for(company_id)})


@bp.patch("/<company_id>")
@login_required(ADMIN, COMPANY_ADMIN)
def edit_company(user, company_id):
    company = _company_or_404(company_id)
    if not company:
        return error("Company not found", 404)
    if not _can_manage(user, company.id):
        return error("You can only edit your own company", 403)
    try:
        data = CompanyEditSchema().load(request.get_json() or {})
    except ValidationError as err:
        return error("Invalid input", 400, details=err.messages)
    if "name" in data and Company.query.filter(Company.name == data["name"], Company.id != company.id).first():
        return error("Another company already uses this name", 409)
    for key, value in data.items():
        setattr(company, key, value)
    db.session.commit()
    return jsonify({"company": company.to_dict()})


@bp.delete("/<company_id>")
@login_required(ADMIN)
def delete_company(user, company_id):
    company = _company_or_404(company_id)
    if not company:
        return error("Company not found", 404)
    company.is_hidden = True
    db.session.commit()
    return jsonify({"message": "Company removed"})


@bp.post("/<company_id>/verify")
@login_required(ADMIN)
def set_verified(user, company_id):
    company = _company_or_404(company_id)
    if not company:
        return error("Company not found", 404)
    company.verified = bool((request.get_json() or {}).get("verified", True))
    db.session.commit()
    return jsonify({"company": company.to_dict()})


# ---- branches -------------------------------------------------------------------------------------------------

@bp.post("/<company_id>/branches")
@login_required(ADMIN, COMPANY_ADMIN)
def add_branch(user, company_id):
    company = _company_or_404(company_id)
    if not company:
        return error("Company not found", 404)
    if not _can_manage(user, company.id):
        return error("You can only add branches to your own company", 403)
    try:
        data = BranchSchema().load(request.get_json() or {})
    except ValidationError as err:
        return error("Invalid input", 400, details=err.messages)
    admin_email = data.pop("admin_email", None)
    if admin_email and User.query.filter_by(email=admin_email.lower()).first():
        return error("The branch admin email is already registered", 409)
    branch = Branch(company_id=company.id, **data)
    db.session.add(branch)
    db.session.flush()
    account = None
    if admin_email:
        password = generate_password()
        db.session.add(User(email=admin_email.lower(), name=f"{branch.name} admin", role=BRANCH_ADMIN,
                            company_id=company.id, branch_id=branch.id, avatar=company.logo,
                            password=bcrypt.generate_password_hash(password).decode()))
        account = {"email": admin_email.lower(), "password": password}
    db.session.commit()
    return jsonify({"branch": branch.to_dict(), "account": account}), 201


@bp.patch("/branches/<branch_id>")
@login_required(ADMIN, COMPANY_ADMIN, BRANCH_ADMIN)
def edit_branch(user, branch_id):
    branch = db.session.get(Branch, branch_id)
    if not branch or branch.is_hidden:
        return error("Branch not found", 404)
    if not (_can_manage(user, branch.company_id) or (user.role == BRANCH_ADMIN and user.branch_id == branch.id)):
        return error("You cannot edit this branch", 403)
    try:
        data = BranchSchema(partial=True, exclude=("admin_email",)).load(request.get_json() or {})
    except ValidationError as err:
        return error("Invalid input", 400, details=err.messages)
    for key, value in data.items():
        setattr(branch, key, value)
    db.session.commit()
    return jsonify({"branch": branch.to_dict()})


@bp.delete("/branches/<branch_id>")
@login_required(ADMIN, COMPANY_ADMIN)
def delete_branch(user, branch_id):
    branch = db.session.get(Branch, branch_id)
    if not branch or branch.is_hidden:
        return error("Branch not found", 404)
    if not _can_manage(user, branch.company_id):
        return error("You cannot delete this branch", 403)
    branch.is_hidden = True
    db.session.commit()
    return jsonify({"message": "Branch removed"})


# ---- registration requests ------------------------------------------------------------------------------------

@bp.post("/registrations")
def request_registration():
    try:
        data = CompanyRegistrationSchema().load(request.get_json() or {})
    except ValidationError as err:
        return error("Invalid input", 400, details=err.messages)
    if not db.session.get(Category, data["category"]):
        return error("Unknown category", 400, details={"category": ["Unknown category"]})
    if Company.query.filter_by(name=data["name"]).first():
        return error("A company with this name already exists", 409, details={"name": ["Already exists"]})
    if User.query.filter_by(email=data["admin_email"].lower()).first():
        return error("The admin email is already registered", 409, details={"admin_email": ["Already registered"]})
    reg = CompanyRegistration(**data)
    db.session.add(reg)
    db.session.commit()
    return jsonify({"registration": reg.to_dict()}), 201


@bp.get("/registrations")
@login_required(ADMIN)
def list_registrations(user):
    status = request.args.get("status", "pending")
    regs = (CompanyRegistration.query.filter_by(status=status)
            .order_by(CompanyRegistration.created_at.desc()).all())
    return jsonify({"registrations": [r.to_dict() for r in regs]})


@bp.post("/registrations/<reg_id>/decision")
@login_required(ADMIN)
def decide_registration(user, reg_id):
    reg = db.session.get(CompanyRegistration, reg_id)
    if not reg or reg.status != "pending":
        return error("Registration not found or already decided", 404)
    body = request.get_json() or {}
    approve = bool(body.get("approve"))
    if not approve:
        reg.status = "rejected"
        reg.decision_note = (body.get("reason") or "").strip()[:500] or None
        db.session.commit()
        return jsonify({"registration": reg.to_dict()})
    if Company.query.filter_by(name=reg.name).first():
        return error("A company with this name already exists", 409)
    company = Company(name=reg.name, email=reg.email, phone=reg.phone, description=reg.description,
                      website=reg.website, business_registration=reg.business_registration,
                      social_links=reg.social_links, logo=reg.logo, category=reg.category, address=reg.address)
    db.session.add(company)
    db.session.flush()
    password = generate_password()
    db.session.add(User(email=reg.admin_email.lower(), name=f"{reg.name} admin", role=COMPANY_ADMIN,
                        company_id=company.id, avatar=reg.logo,
                        password=bcrypt.generate_password_hash(password).decode()))
    reg.status = "approved"
    db.session.commit()
    # In production this password would be emailed; the demo returns it so the admin can hand it over.
    return jsonify({"registration": reg.to_dict(), "company": company.to_dict(),
                    "account": {"email": reg.admin_email.lower(), "password": password}}), 201
