"""Data for the admin dashboard (dashboard/): platform statistics, chart series and management tables."""
from collections import Counter, defaultdict
from datetime import timedelta

from flask import Blueprint, jsonify, request
from marshmallow import Schema, ValidationError, fields, validate

from ..extensions import bcrypt, db
from ..models import (ADMIN, BRANCH_ADMIN, COMPANY_ADMIN, CRITERIA, ROLE_NAMES, USER, Branch, Category, Company,
                      CompanyRegistration, CompanyVisit, Flag, Review, User, utcnow)
from ..security import error, login_required
from ..services import ratings_by_company
from .companies import generate_password

bp = Blueprint("admin", __name__)
DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
SLOTS = ["0-4", "4-8", "8-12", "12-16", "16-20", "20-24"]


def _pct(part, whole):
    return round(100 * part / whole, 1) if whole else 0.0


@bp.get("/stats")
@login_required(ADMIN)
def stats(user):
    now = utcnow()
    users = User.query.filter_by(is_hidden=False).all()
    customers = [u for u in users if u.role == USER]
    companies = Company.query.filter_by(is_hidden=False).all()
    branches = Branch.query.filter_by(is_hidden=False).all()
    reviews = Review.query.filter_by(is_hidden=False).all()
    month_ago, two_months_ago = now - timedelta(days=30), now - timedelta(days=60)
    new_30 = sum(1 for u in users if u.created_at >= month_ago)
    prev_30 = sum(1 for u in users if two_months_ago <= u.created_at < month_ago)
    recent_branch_ids = {r.branch_id for r in reviews if r.branch_id and r.created_at >= now - timedelta(days=90)}
    reviewers = Counter(r.user_id for r in reviews)
    return jsonify({
        "companies": len(companies),
        "verified_companies": sum(1 for c in companies if c.verified),
        "branches": len(branches),
        "inactive_branches": sum(1 for b in branches if b.id not in recent_branch_ids),
        "pending_registrations": CompanyRegistration.query.filter_by(status="pending").count(),
        "users": len(users),
        "customers": len(customers),
        "new_users_30d": new_30,
        "new_users_today": sum(1 for u in users if u.created_at.date() == now.date()),
        "user_growth_rate": _pct(new_30 - prev_30, prev_30) if prev_30 else _pct(new_30, max(1, len(users) - new_30)),
        "active_users_30d": sum(1 for u in users if u.last_login >= month_ago),
        "churn_rate": _pct(sum(1 for u in customers if u.last_login < now - timedelta(days=90)), len(customers)),
        "banned_users": sum(1 for u in users if u.banned),
        "reviews": len(reviews),
        "reviewer_retention": _pct(sum(1 for n in reviewers.values() if n >= 2), len(reviewers)),
        "pending_flags": Flag.query.filter_by(status="pending").count(),
        "average_rating": round(sum(r.rating for r in reviews) / len(reviews), 2) if reviews else None,
    })


@bp.get("/series")
@login_required(ADMIN)
def series(user):
    now = utcnow()
    users = User.query.filter_by(is_hidden=False).all()
    reviews = Review.query.filter_by(is_hidden=False).all()
    companies = Company.query.filter_by(is_hidden=False).all()
    visits = CompanyVisit.query.all()
    categories = {c.id: c.name for c in Category.query.all()}

    def cumulative_by_month(dates, months=12):
        out, start = [], now.replace(day=1)
        keys = []
        for i in range(months - 1, -1, -1):
            y, m = start.year, start.month - i
            while m <= 0:
                m += 12
                y -= 1
            keys.append((y, m))
        for y, m in keys:
            end = (now if (y, m) == (now.year, now.month)
                   else (now.replace(year=y + (m == 12), month=1 if m == 12 else m + 1, day=1)))
            out.append({"month": f"{y}-{m:02d}", "total": sum(1 for d in dates if d < end),
                        "new": sum(1 for d in dates if d.year == y and d.month == m)})
        return out

    activity = defaultdict(Counter)
    for when in [r.created_at for r in reviews] + [v.visited_at for v in visits]:
        activity[DAYS[when.weekday()]][SLOTS[when.hour // 4]] += 1

    per_day = Counter(r.created_at.date().isoformat() for r in reviews)
    ratings = ratings_by_company()
    return jsonify({
        "users_per_month": cumulative_by_month([u.created_at for u in users]),
        "companies_per_month": cumulative_by_month([c.created_at for c in companies], 24),
        "reviews_per_day": [{"date": d, "reviews": n} for d, n in sorted(per_day.items())],
        "category_distribution": [{"name": categories.get(k, "Other"), "value": n}
                                  for k, n in Counter(c.category for c in companies).most_common()],
        "company_status": [
            {"name": "Verified", "value": sum(1 for c in companies if c.verified)},
            {"name": "Not verified", "value": sum(1 for c in companies if not c.verified)},
            {"name": "Rejected requests", "value": CompanyRegistration.query.filter_by(status="rejected").count()},
        ],
        "reviews_per_company": sorted(({"name": c.name, "reviews": ratings.get(c.id, (0, 0))[1]} for c in companies),
                                      key=lambda x: x["reviews"], reverse=True),
        "visits_by_weekday": [{"day": d, "visits": sum(activity[d].values())} for d in DAYS],
        "visits_by_month": [{"month": m["month"], "visits": m["new"]}
                            for m in cumulative_by_month([v.visited_at for v in visits])],
        "visits_by_year": [{"year": str(y), "visits": n}
                           for y, n in sorted(Counter(v.visited_at.year for v in visits).items())],
        "activity_heatmap": [{"name": d, **{s: activity[d][s] for s in SLOTS}} for d in DAYS],
        "users_by_city": [{"name": city or "Unknown", "value": n}
                          for city, n in Counter(u.city for u in users if u.role == USER).most_common(6)],
        "rating_distribution": [{"stars": s, "count": sum(1 for r in reviews if round(r.rating) == s)}
                                for s in range(1, 6)],
    })


@bp.get("/companies")
@login_required(ADMIN)
def companies(user):
    ratings = ratings_by_company()
    categories = {c.id: c.name for c in Category.query.all()}
    review_counts = Counter(r.branch_id for r in Review.query.filter_by(is_hidden=False).all() if r.branch_id)
    out = []
    for c in Company.query.filter_by(is_hidden=False).order_by(Company.created_at.desc()).all():
        out.append(dict(c.to_dict(), category_name=categories.get(c.category), rating=ratings.get(c.id, (None, 0))[0],
                        review_count=ratings.get(c.id, (None, 0))[1],
                        branches=[dict(b.to_dict(), reviews=review_counts.get(b.id, 0))
                                  for b in Branch.query.filter_by(company_id=c.id, is_hidden=False).all()]))
    return jsonify({"companies": out})


@bp.get("/reviews")
@login_required(ADMIN)
def reviews(user):
    pending = defaultdict(list)
    for f in Flag.query.filter_by(status="pending").all():
        pending[f.review_id].append(f.to_dict())
    names = {c.id: c.name for c in Company.query.all()}
    out = []
    for r in Review.query.filter_by(is_hidden=False).order_by(Review.created_at.desc()).all():
        author = db.session.get(User, r.user_id)
        out.append({
            "id": r.id, "name": "Anonymous" if r.is_anonymous or not author else author.name,
            "date": r.created_at.date().isoformat(), "rating": r.rating,
            "criteria": {c: getattr(r, c) for c in CRITERIA}, "company": names.get(r.company_id),
            "company_id": r.company_id, "feedback": r.description, "flags": pending.get(r.id, []),
        })
    return jsonify({"reviews": out})


class NewUserSchema(Schema):
    name = fields.String(required=True, validate=validate.Length(min=2, max=60))
    email = fields.Email(required=True)
    role = fields.Integer(load_default=USER, validate=validate.OneOf([ADMIN, USER, COMPANY_ADMIN, BRANCH_ADMIN]))
    company_id = fields.String(allow_none=True)


@bp.post("/users")
@login_required(ADMIN)
def create_user(user):
    try:
        data = NewUserSchema().load(request.get_json() or {})
    except ValidationError as err:
        return error("Invalid input", 400, details=err.messages)
    if User.query.filter_by(email=data["email"].lower()).first():
        return error("This email is already registered", 409)
    if data["role"] in (COMPANY_ADMIN, BRANCH_ADMIN) and not db.session.get(Company, data.get("company_id") or ""):
        return error("Choose the company this account manages", 400)
    password = generate_password()
    new = User(name=data["name"], email=data["email"].lower(), role=data["role"],
               company_id=data.get("company_id") if data["role"] in (COMPANY_ADMIN, BRANCH_ADMIN) else None,
               password=bcrypt.generate_password_hash(password).decode())
    db.session.add(new)
    db.session.commit()
    return jsonify({"user": dict(new.to_dict(private=True), review_count=0),
                    "account": {"email": new.email, "password": password}}), 201


@bp.get("/roles")
def roles():
    return jsonify({"roles": [{"id": k, "name": v} for k, v in ROLE_NAMES.items()]})
