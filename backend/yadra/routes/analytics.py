"""Dashboards: platform-wide for admins, per company for company and branch admins. Portable across SQLite/Postgres/MySQL."""
from collections import Counter, defaultdict
from datetime import datetime, timedelta

from flask import Blueprint, jsonify, request

from ..extensions import db
from ..models import utcnow, ADMIN, BRANCH_ADMIN, COMPANY_ADMIN, CRITERIA, Branch, Category, Company, Flag, Review, User
from ..security import error, login_required
from ..services import rating_summary, ratings_by_company, response_stats, serialize_review, visible_reviews

bp = Blueprint("analytics", __name__)


def _months(n):
    now = utcnow().replace(day=1)
    out = []
    for _ in range(n):
        out.append(now.strftime("%Y-%m"))
        now = (now - timedelta(days=1)).replace(day=1)
    return list(reversed(out))


def _monthly(rows, months, key=lambda r: r.created_at):
    counts = Counter(key(r).strftime("%Y-%m") for r in rows)
    return [{"month": m, "count": counts.get(m, 0)} for m in months]


def _monthly_rating(reviews, months):
    acc = defaultdict(list)
    for r in reviews:
        acc[r.created_at.strftime("%Y-%m")].append(r.rating)
    return [{"month": m, "rating": round(sum(acc[m]) / len(acc[m]), 2) if acc[m] else None, "count": len(acc[m])}
            for m in months]


@bp.get("/overview")
@login_required(ADMIN)
def overview(user):
    months = _months(request.args.get("months", 12, type=int))
    since = utcnow() - timedelta(days=30)
    reviews = visible_reviews().all()
    users = User.query.filter_by(is_hidden=False).all()
    companies = Company.query.filter_by(is_hidden=False).all()
    categories = {c.id: c.name for c in Category.query.all()}
    ratings = ratings_by_company()
    top = sorted((c for c in companies if c.id in ratings), key=lambda c: (ratings[c.id][0], ratings[c.id][1]),
                 reverse=True)[:5]
    return jsonify({
        "kpis": {
            "users": len(users),
            "active_users_30d": sum(1 for u in users if u.last_login and u.last_login >= since),
            "new_users_30d": sum(1 for u in users if u.created_at >= since),
            "companies": len(companies),
            "verified_companies": sum(1 for c in companies if c.verified),
            "branches": Branch.query.filter_by(is_hidden=False).count(),
            "reviews": len(reviews),
            "average_rating": rating_summary(reviews)["rating"],
            "pending_flags": Flag.query.filter_by(status="pending").count(),
            "banned_users": sum(1 for u in users if u.banned),
        },
        "reviews_per_month": _monthly(reviews, months),
        "users_per_month": _monthly(users, months),
        "rating_distribution": rating_summary(reviews)["distribution"],
        "criteria": rating_summary(reviews)["criteria"],
        "companies_by_category": [{"category": categories.get(k, "Other"), "count": v}
                                  for k, v in Counter(c.category for c in companies).most_common()],
        "top_companies": [{"id": c.id, "name": c.name, "logo": c.logo, "rating": ratings[c.id][0],
                           "review_count": ratings[c.id][1]} for c in top],
        "responses": response_stats(reviews),
    })


@bp.get("/company/<company_id>")
@login_required(ADMIN, COMPANY_ADMIN, BRANCH_ADMIN)
def company_dashboard(user, company_id):
    company = db.session.get(Company, company_id)
    if not company or company.is_hidden:
        return error("Company not found", 404)
    if user.role != ADMIN and user.company_id != company.id:
        return error("You can only see your own company's dashboard", 403)
    months = _months(request.args.get("months", 12, type=int))
    q = visible_reviews(company_id=company.id)
    if user.role == BRANCH_ADMIN:
        q = q.filter_by(branch_id=user.branch_id)
    reviews = q.order_by(Review.created_at.desc()).all()
    branches = Branch.query.filter_by(company_id=company.id, is_hidden=False).all()
    unanswered = [r for r in reviews if not any(x for x in serialize_review(r)["responses"])][:10]
    tags = Counter(t for r in reviews for t in (r.tags or "").split(",") if t)
    return jsonify({
        "company": company.to_dict(),
        "summary": rating_summary(reviews),
        "responses": response_stats(reviews),
        "rating_per_month": _monthly_rating(reviews, months),
        "branches": [dict(b.to_dict(), summary=rating_summary(visible_reviews(branch_id=b.id))) for b in branches
                     if user.role != BRANCH_ADMIN or b.id == user.branch_id],
        "top_tags": [{"tag": t, "count": n} for t, n in tags.most_common(8)],
        "unanswered": [serialize_review(r, user.id) for r in unanswered],
        "criteria_keys": list(CRITERIA),
    })
