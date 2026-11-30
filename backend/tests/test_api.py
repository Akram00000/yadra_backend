import pytest

from yadra import create_app
from yadra.config import TestConfig
from yadra.extensions import db
from yadra.models import Company, Flag, Review

PW = "Demo1234"


@pytest.fixture()
def client():
    app = create_app(TestConfig)
    with app.test_client() as c:
        with app.app_context():
            yield c
            db.session.remove()


def login(client, email):
    r = client.post("/api/auth/login", json={"email": email, "password": PW})
    assert r.status_code == 200, r.get_json()
    return {"Authorization": f"Bearer {r.get_json()['token']}"}


def test_public_browse(client):
    companies = client.get("/api/companies").get_json()["companies"]
    assert len(companies) >= 10
    first = companies[0]
    assert first["rating"] >= companies[-1]["rating"] or companies[-1]["rating"] is None
    detail = client.get(f"/api/companies/{first['id']}").get_json()["company"]
    assert set(detail["summary"]["criteria"]) == {"product_quality", "price", "delivery_speed", "ease_of_use",
                                                   "customer_service"}
    reviews = client.get(f"/api/companies/{first['id']}/reviews?sort=helpful").get_json()["reviews"]
    assert reviews and "author" in reviews[0] and "responses" in reviews[0]
    assert client.get("/api/companies?q=bank").get_json()["companies"][0]["name"] == "Atlas Bank"
    assert client.get(f"/api/companies/{first['id']}/suggestions").status_code == 200


def test_register_login_review_like(client):
    r = client.post("/api/auth/register", json={"email": "new@x.dz", "password": "abcdefg1", "name": "New User"})
    assert r.status_code == 201
    headers = {"Authorization": f"Bearer {r.get_json()['token']}"}
    # The account can sign in again (previously new accounts were treated as banned).
    assert client.post("/api/auth/login", json={"email": "new@x.dz", "password": "abcdefg1"}).status_code == 200
    company = Company.query.filter_by(name="Kasbah Market").first()
    payload = {"company_id": company.id, "content": "Lovely products and careful packaging.",
               "rating": {"general_rating": 5, "product_quality": 5, "price": 4, "delivery_speed": 4,
                          "ease_of_use": 5, "customer_service": 5}, "tags": ["quality"]}
    r = client.post("/api/reviews", json=payload, headers=headers)
    assert r.status_code == 201, r.get_json()
    assert client.post("/api/reviews", json=payload, headers=headers).status_code == 409
    other = login(client, "user@yadra.demo")
    rid = r.get_json()["review"]["id"]
    assert client.post(f"/api/reviews/{rid}/like", headers=other).get_json() == {"liked": True, "likes": 1}
    assert client.post(f"/api/reviews/{rid}/like", headers=headers).status_code == 400


def test_company_reply_flag_and_moderation(client):
    company_admin = login(client, "company@yadra.demo")
    nexa = Company.query.filter_by(name="Nexa Mobile").first()
    flagged = {f.review_id for f in Flag.query.all()}
    review = next(r for r in Review.query.filter_by(company_id=nexa.id, is_hidden=False) if r.id not in flagged)
    r = client.post(f"/api/reviews/{review.id}/responses", json={"description": "Thanks!"}, headers=company_admin)
    assert r.status_code == 201
    r = client.post(f"/api/reviews/{review.id}/flag", json={"reason": "Fake review, no such customer."},
                    headers=company_admin)
    assert r.status_code == 201
    # A company cannot flag reviews about another company.
    other = Review.query.filter(Review.company_id != nexa.id).first()
    assert client.post(f"/api/reviews/{other.id}/flag", json={"reason": "x" * 20},
                       headers=company_admin).status_code == 403
    admin = login(client, "admin@yadra.demo")
    flags = client.get("/api/moderation/flags", headers=admin).get_json()["flags"]
    flag = next(f for f in flags if f["review_id"] == review.id)
    assert client.post(f"/api/moderation/flags/{flag['id']}/decision", json={"uphold": True},
                       headers=admin).status_code == 200
    ids = [x["id"] for x in client.get(f"/api/companies/{nexa.id}/reviews").get_json()["reviews"]]
    assert review.id not in ids


def test_dashboards_and_permissions(client):
    admin = login(client, "admin@yadra.demo")
    data = client.get("/api/analytics/overview", headers=admin).get_json()
    assert data["kpis"]["companies"] >= 10 and len(data["reviews_per_month"]) == 12
    user = login(client, "user@yadra.demo")
    assert client.get("/api/analytics/overview", headers=user).status_code == 403
    company_admin = login(client, "company@yadra.demo")
    nexa = Company.query.filter_by(name="Nexa Mobile").first()
    dash = client.get(f"/api/analytics/company/{nexa.id}", headers=company_admin).get_json()
    assert dash["summary"]["count"] > 0
    other = Company.query.filter(Company.id != nexa.id).first()
    assert client.get(f"/api/analytics/company/{other.id}", headers=company_admin).status_code == 403
    branch = login(client, "branch@yadra.demo")
    assert len(client.get(f"/api/analytics/company/{nexa.id}", headers=branch).get_json()["branches"]) == 1


def test_registration_flow_and_ban(client):
    cats = client.get("/api/categories").get_json()["categories"]
    r = client.post("/api/companies/registrations", json={
        "name": "Test Co", "email": "a@test.example", "admin_email": "boss@test.example",
        "description": "A company created by the test suite.", "category": cats[0]["id"]})
    assert r.status_code == 201
    admin = login(client, "admin@yadra.demo")
    reg_id = r.get_json()["registration"]["id"]
    r = client.post(f"/api/companies/registrations/{reg_id}/decision", json={"approve": True}, headers=admin)
    assert r.status_code == 201
    account = r.get_json()["account"]
    assert client.post("/api/auth/login", json=account).status_code == 200
    users = client.get("/api/moderation/users?q=user@yadra", headers=admin).get_json()["users"]
    uid = users[0]["id"]
    client.post(f"/api/moderation/users/{uid}/ban", json={"banned": True}, headers=admin)
    assert client.post("/api/auth/login", json={"email": "user@yadra.demo", "password": PW}).status_code == 403


def test_logout_revokes_token(client):
    headers = login(client, "user@yadra.demo")
    assert client.post("/api/auth/logout", headers=headers).status_code == 200
    assert client.get("/api/auth/me", headers=headers).status_code == 401


def test_admin_dashboard_endpoints(client):
    admin = login(client, "admin@yadra.demo")
    stats = client.get("/api/admin/stats", headers=admin).get_json()
    assert stats["companies"] >= 10 and stats["pending_registrations"] == 2 and stats["pending_flags"] >= 2
    series = client.get("/api/admin/series", headers=admin).get_json()
    assert len(series["users_per_month"]) == 12 and len(series["activity_heatmap"]) == 7
    assert sum(x["visits"] for x in series["visits_by_weekday"]) > 0
    companies = client.get("/api/admin/companies", headers=admin).get_json()["companies"]
    assert any(c["branches"] for c in companies)
    reviews = client.get("/api/admin/reviews", headers=admin).get_json()["reviews"]
    assert any(r["flags"] for r in reviews)
    r = client.post("/api/admin/users", json={"name": "Mod", "email": "mod@x.dz", "role": 1}, headers=admin)
    assert r.status_code == 201 and client.post("/api/auth/login", json=r.get_json()["account"]).status_code == 200
    user = login(client, "user@yadra.demo")
    assert client.get("/api/admin/stats", headers=user).status_code == 403
    regs = client.get("/api/companies/registrations", headers=admin).get_json()["registrations"]
    r = client.post(f"/api/companies/registrations/{regs[0]['id']}/decision", json={"approve": False, "reason": "Duplicate"},
                    headers=admin)
    assert r.get_json()["registration"]["decision_note"] == "Duplicate"
