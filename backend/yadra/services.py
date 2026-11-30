"""Rating aggregation, serialisation and suggestions shared by the routes."""
from collections import Counter

from sqlalchemy import func

from .extensions import db
from .models import CRITERIA, Branch, Category, Company, CompanyVisit, Like, Response, Review, User


def visible_reviews(company_id=None, branch_id=None):
    q = Review.query.filter_by(is_hidden=False)
    if company_id:
        q = q.filter_by(company_id=company_id)
    if branch_id:
        q = q.filter_by(branch_id=branch_id)
    return q


def rating_summary(reviews):
    """Average overall rating, per-criterion averages and the 1-5 star distribution."""
    reviews = list(reviews)
    n = len(reviews)
    distribution = {str(s): 0 for s in range(1, 6)}
    for r in reviews:
        distribution[str(min(5, max(1, round(r.rating))))] += 1
    if not n:
        return {"rating": None, "count": 0, "criteria": {c: None for c in CRITERIA}, "distribution": distribution}
    return {
        "rating": round(sum(r.rating for r in reviews) / n, 2),
        "count": n,
        "criteria": {c: round(sum(getattr(r, c) for r in reviews) / n, 2) for c in CRITERIA},
        "distribution": distribution,
    }


def ratings_by_company():
    rows = (db.session.query(Review.company_id, func.avg(Review.rating), func.count(Review.id))
            .filter(Review.is_hidden.is_(False)).group_by(Review.company_id).all())
    return {cid: (round(avg, 2), count) for cid, avg, count in rows}


def response_stats(reviews):
    """How many reviews got a reply, and the average time to the first reply, in hours."""
    reviews = list(reviews)
    answered, hours = 0, []
    for r in reviews:
        first = (Response.query.filter_by(review_id=r.id, is_hidden=False)
                 .order_by(Response.created_at).first())
        if first:
            answered += 1
            hours.append((first.created_at - r.created_at).total_seconds() / 3600)
    return {
        "reviews": len(reviews),
        "answered": answered,
        "response_rate": round(answered / len(reviews), 3) if reviews else None,
        "avg_response_hours": round(sum(hours) / len(hours), 1) if hours else None,
    }


def company_card(company, ratings=None, categories=None):
    ratings = ratings if ratings is not None else ratings_by_company()
    categories = categories if categories is not None else {c.id: c.name for c in Category.query.all()}
    avg, count = ratings.get(company.id, (None, 0))
    data = company.to_dict()
    data.update({"rating": avg, "review_count": count, "category_name": categories.get(company.category)})
    return data


def serialize_review(review, viewer_id=None, include_company=False):
    data = review.to_dict()
    author = db.session.get(User, review.user_id)
    if review.is_anonymous or not author:
        data["author"] = {"name": "Anonymous", "avatar": None}
    elif author.is_hidden:
        data["author"] = {"name": "Former member", "avatar": None}
    else:
        data["author"] = {"id": author.id, "name": author.name, "avatar": author.avatar, "city": author.city}
    data["likes"] = Like.query.filter_by(review_id=review.id).count()
    data["liked"] = bool(viewer_id and Like.query.filter_by(review_id=review.id, user_id=viewer_id).first())
    responses = (Response.query.filter_by(review_id=review.id, is_hidden=False)
                 .order_by(Response.created_at).all())
    data["responses"] = []
    for resp in responses:
        item = resp.to_dict()
        responder = db.session.get(User, resp.user_id)
        item["author"] = responder.to_dict() if responder else None
        data["responses"].append(item)
    if review.branch_id:
        branch = db.session.get(Branch, review.branch_id)
        data["branch_name"] = branch.name if branch else None
    if include_company:
        company = db.session.get(Company, review.company_id)
        data["company"] = {"id": company.id, "name": company.name, "logo": company.logo} if company else None
    return data


def suggestions_for(company_id, limit=4):
    """Companies most often visited by the people who visited this one; falls back to the same category."""
    visits = CompanyVisit.query.filter_by(company_id=company_id).all()
    users = {v.user_id for v in visits if v.user_id}
    guests = {v.guest_id for v in visits if v.guest_id}
    counter = Counter()
    if users or guests:
        others = CompanyVisit.query.filter(CompanyVisit.company_id != company_id).filter(
            db.or_(CompanyVisit.user_id.in_(users), CompanyVisit.guest_id.in_(guests))).all()
        counter.update(v.company_id for v in others)
    ids = [cid for cid, _ in counter.most_common(limit)]
    if len(ids) < limit:
        company = db.session.get(Company, company_id)
        same = (Company.query.filter(Company.category == company.category, Company.id != company_id,
                                     Company.is_hidden.is_(False), Company.id.notin_(ids)).limit(limit - len(ids)).all())
        ids += [c.id for c in same]
    ratings = ratings_by_company()
    companies = [db.session.get(Company, cid) for cid in ids]
    return [company_card(c, ratings) for c in companies if c and not c.is_hidden]
