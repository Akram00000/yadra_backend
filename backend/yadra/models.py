"""Database models. Roles: 1 admin, 2 user, 3 company admin, 4 branch admin."""
import uuid
from datetime import datetime, timezone

from .extensions import db

ADMIN, USER, COMPANY_ADMIN, BRANCH_ADMIN = 1, 2, 3, 4
ROLE_NAMES = {ADMIN: "admin", USER: "user", COMPANY_ADMIN: "company_admin", BRANCH_ADMIN: "branch_admin"}
CRITERIA = ("product_quality", "price", "delivery_speed", "ease_of_use", "customer_service")


def utcnow():
    """Naive UTC timestamp (what the database columns store)."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _uuid():
    return str(uuid.uuid4())


def _iso(value):
    return value.isoformat(timespec="seconds") if value else None


class Role(db.Model):
    __tablename__ = "role"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(60), nullable=False, unique=True)


class Category(db.Model):
    __tablename__ = "category"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False, unique=True)
    icon = db.Column(db.String(40), nullable=True)

    def to_dict(self):
        return {"id": self.id, "name": self.name, "icon": self.icon}


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(128), nullable=False)
    name = db.Column(db.String(60), nullable=False)
    phone = db.Column(db.String(20))
    role = db.Column(db.Integer, db.ForeignKey("role.id"), nullable=False, default=USER)
    company_id = db.Column(db.String(36), db.ForeignKey("company.id", ondelete="CASCADE"))
    branch_id = db.Column(db.String(36), db.ForeignKey("branch.id", ondelete="CASCADE"))
    avatar = db.Column(db.String(300))
    city = db.Column(db.String(120))
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    last_login = db.Column(db.DateTime, nullable=False, default=utcnow)
    banned = db.Column(db.Boolean, nullable=False, default=False)
    is_hidden = db.Column(db.Boolean, nullable=False, default=False)

    def to_dict(self, private=False):
        data = {
            "id": self.id,
            "name": self.name,
            "avatar": self.avatar,
            "role": self.role,
            "role_name": ROLE_NAMES.get(self.role),
            "company_id": self.company_id,
            "branch_id": self.branch_id,
        }
        if private:
            data.update({
                "email": self.email,
                "phone": self.phone,
                "city": self.city,
                "created_at": _iso(self.created_at),
                "last_login": _iso(self.last_login),
                "banned": self.banned,
            })
        return data


class Company(db.Model):
    __tablename__ = "company"
    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    name = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(132), nullable=False)
    phone = db.Column(db.String(40))
    description = db.Column(db.Text, nullable=False, default="")
    website = db.Column(db.String(200))
    business_registration = db.Column(db.String(80), unique=True)
    social_links = db.Column(db.String(300))
    logo = db.Column(db.String(300))
    category = db.Column(db.Integer, db.ForeignKey("category.id"))
    address = db.Column(db.String(200))
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    visits = db.Column(db.Integer, nullable=False, default=0)
    verified = db.Column(db.Boolean, nullable=False, default=False)
    is_hidden = db.Column(db.Boolean, nullable=False, default=False)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "description": self.description,
            "website": self.website,
            "social_links": self.social_links,
            "logo": self.logo,
            "category": self.category,
            "address": self.address,
            "created_at": _iso(self.created_at),
            "visits": self.visits,
            "verified": self.verified,
        }


class Branch(db.Model):
    __tablename__ = "branch"
    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    company_id = db.Column(db.String(36), db.ForeignKey("company.id", ondelete="CASCADE"), nullable=False)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120))
    phone = db.Column(db.String(40))
    address = db.Column(db.String(200))
    visits = db.Column(db.Integer, nullable=False, default=0)
    is_hidden = db.Column(db.Boolean, nullable=False, default=False)

    def to_dict(self):
        return {
            "id": self.id,
            "company_id": self.company_id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "address": self.address,
            "visits": self.visits,
        }


class CompanyRegistration(db.Model):
    """A company's request to join the platform, validated by an admin."""
    __tablename__ = "company_register"
    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    name = db.Column(db.String(80), nullable=False)
    contact_name = db.Column(db.String(80))
    email = db.Column(db.String(132), nullable=False)
    admin_email = db.Column(db.String(132), nullable=False)
    phone = db.Column(db.String(40))
    description = db.Column(db.Text, nullable=False, default="")
    website = db.Column(db.String(200))
    business_registration = db.Column(db.String(80))
    social_links = db.Column(db.String(300))
    logo = db.Column(db.String(300))
    category = db.Column(db.Integer, db.ForeignKey("category.id"))
    address = db.Column(db.String(200))
    status = db.Column(db.String(20), nullable=False, default="pending")  # pending / approved / rejected
    decision_note = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "contact_name": self.contact_name,
            "email": self.email,
            "admin_email": self.admin_email,
            "phone": self.phone,
            "description": self.description,
            "website": self.website,
            "business_registration": self.business_registration,
            "social_links": self.social_links,
            "logo": self.logo,
            "category": self.category,
            "address": self.address,
            "status": self.status,
            "decision_note": self.decision_note,
            "created_at": _iso(self.created_at),
        }


class Review(db.Model):
    __tablename__ = "review"
    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    user_id = db.Column(db.String(36), db.ForeignKey("users.id"), nullable=False)
    company_id = db.Column(db.String(36), db.ForeignKey("company.id", ondelete="CASCADE"), nullable=False)
    branch_id = db.Column(db.String(36), db.ForeignKey("branch.id", ondelete="CASCADE"))
    title = db.Column(db.String(120))
    description = db.Column(db.Text, nullable=False)
    rating = db.Column(db.Float, nullable=False)
    product_quality = db.Column(db.Float, nullable=False)
    price = db.Column(db.Float, nullable=False)
    delivery_speed = db.Column(db.Float, nullable=False)
    ease_of_use = db.Column(db.Float, nullable=False)
    customer_service = db.Column(db.Float, nullable=False)
    tags = db.Column(db.String(300), nullable=False, default="")
    is_anonymous = db.Column(db.Boolean, nullable=False, default=False)
    is_hidden = db.Column(db.Boolean, nullable=False, default=False)
    date_of_experience = db.Column(db.String(20))
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "company_id": self.company_id,
            "branch_id": self.branch_id,
            "title": self.title,
            "description": self.description,
            "rating": self.rating,
            "criteria": {c: getattr(self, c) for c in CRITERIA},
            "tags": [t for t in (self.tags or "").split(",") if t],
            "is_anonymous": self.is_anonymous,
            "date_of_experience": self.date_of_experience,
            "created_at": _iso(self.created_at),
        }


class Flag(db.Model):
    __tablename__ = "flagged"
    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    review_id = db.Column(db.String(36), db.ForeignKey("review.id", ondelete="CASCADE"), nullable=False)
    user_id = db.Column(db.String(36), db.ForeignKey("users.id"), nullable=False)
    description = db.Column(db.String(500), nullable=False)
    status = db.Column(db.String(20), nullable=False, default="pending")  # pending / upheld / dismissed
    flagged_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "review_id": self.review_id,
            "user_id": self.user_id,
            "description": self.description,
            "status": self.status,
            "flagged_at": _iso(self.flagged_at),
        }


class Response(db.Model):
    __tablename__ = "response"
    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    review_id = db.Column(db.String(36), db.ForeignKey("review.id", ondelete="CASCADE"), nullable=False)
    user_id = db.Column(db.String(36), db.ForeignKey("users.id"), nullable=False)
    description = db.Column(db.Text, nullable=False)
    is_hidden = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "review_id": self.review_id,
            "user_id": self.user_id,
            "description": self.description,
            "created_at": _iso(self.created_at),
        }


class Like(db.Model):
    __tablename__ = "likes"
    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    review_id = db.Column(db.String(36), db.ForeignKey("review.id", ondelete="CASCADE"), nullable=False)
    user_id = db.Column(db.String(36), db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    __table_args__ = (db.UniqueConstraint("review_id", "user_id"),)


class Guest(db.Model):
    __tablename__ = "guest"
    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)


class CompanyVisit(db.Model):
    """One row per (company, visitor): drives 'people who viewed this also viewed' suggestions."""
    __tablename__ = "company_users"
    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    company_id = db.Column(db.String(36), db.ForeignKey("company.id", ondelete="CASCADE"), nullable=False)
    user_id = db.Column(db.String(36), db.ForeignKey("users.id", ondelete="CASCADE"))
    guest_id = db.Column(db.String(36), db.ForeignKey("guest.id", ondelete="CASCADE"))
    visited_at = db.Column(db.DateTime, nullable=False, default=utcnow)


class RevokedToken(db.Model):
    __tablename__ = "revoked_token"
    jti = db.Column(db.String(64), primary_key=True)
    revoked_at = db.Column(db.DateTime, nullable=False, default=utcnow)
