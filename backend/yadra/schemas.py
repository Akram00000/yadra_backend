from marshmallow import Schema, fields, validate

from .models import CRITERIA

PASSWORD = [validate.Length(min=8, max=128),
            validate.Regexp(r"(?=.*\d)", error="Password must include at least one number")]
PHONE = validate.Regexp(r"^\+?[0-9 ]{6,20}$", error="Invalid phone number")
STAR = validate.Range(min=1, max=5)


class RegisterSchema(Schema):
    email = fields.Email(required=True)
    password = fields.String(required=True, validate=PASSWORD)
    name = fields.String(required=True, validate=validate.Length(min=2, max=60))
    phone = fields.String(validate=PHONE, allow_none=True)
    city = fields.String(validate=validate.Length(max=120), allow_none=True)


class ProfileSchema(Schema):
    name = fields.String(validate=validate.Length(min=2, max=60))
    phone = fields.String(validate=PHONE, allow_none=True)
    city = fields.String(validate=validate.Length(max=120), allow_none=True)
    avatar = fields.Url(allow_none=True)
    password = fields.String(validate=PASSWORD)
    current_password = fields.String()


class RatingSchema(Schema):
    general_rating = fields.Integer(required=True, validate=STAR)
    product_quality = fields.Integer(required=True, validate=STAR)
    price = fields.Integer(required=True, validate=STAR)
    delivery_speed = fields.Integer(required=True, validate=STAR)
    ease_of_use = fields.Integer(required=True, validate=STAR)
    customer_service = fields.Integer(required=True, validate=STAR)


class ReviewSchema(Schema):
    company_id = fields.String(required=True)
    branch_id = fields.String(allow_none=True)
    title = fields.String(validate=validate.Length(max=120), allow_none=True)
    content = fields.String(required=True, validate=validate.Length(min=10, max=2000))
    rating = fields.Nested(RatingSchema, required=True)
    date_of_experience = fields.Date(allow_none=True)
    is_anonymous = fields.Boolean(load_default=False)
    tags = fields.List(fields.String(validate=validate.Length(min=1, max=30)), validate=validate.Length(max=5),
                       load_default=list)


class CompanyRegistrationSchema(Schema):
    name = fields.String(required=True, validate=validate.Length(min=2, max=80))
    contact_name = fields.String(validate=validate.Length(max=80), allow_none=True)
    email = fields.Email(required=True)
    admin_email = fields.Email(required=True)
    phone = fields.String(validate=PHONE, allow_none=True)
    description = fields.String(required=True, validate=validate.Length(min=10, max=2000))
    website = fields.Url(allow_none=True)
    business_registration = fields.String(validate=validate.Length(max=80), allow_none=True)
    social_links = fields.String(validate=validate.Length(max=300), allow_none=True)
    logo = fields.Url(allow_none=True)
    category = fields.Integer(required=True)
    address = fields.String(validate=validate.Length(max=200), allow_none=True)


class CompanyEditSchema(Schema):
    name = fields.String(validate=validate.Length(min=2, max=80))
    email = fields.Email()
    phone = fields.String(validate=PHONE, allow_none=True)
    description = fields.String(validate=validate.Length(min=10, max=2000))
    website = fields.Url(allow_none=True)
    social_links = fields.String(validate=validate.Length(max=300), allow_none=True)
    logo = fields.Url(allow_none=True)
    address = fields.String(validate=validate.Length(max=200), allow_none=True)


class BranchSchema(Schema):
    name = fields.String(required=True, validate=validate.Length(min=2, max=120))
    email = fields.Email(allow_none=True)
    phone = fields.String(validate=PHONE, allow_none=True)
    address = fields.String(validate=validate.Length(max=200), allow_none=True)
    admin_email = fields.Email(allow_none=True)


assert set(RatingSchema().fields) - {"general_rating"} == set(CRITERIA)
