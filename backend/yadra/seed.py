"""Deterministic demo data: fictional companies, users, reviews, replies, likes, flags and visits.

All names are invented. Demo accounts (password Demo1234):
  admin@yadra.demo    platform administrator
  user@yadra.demo     regular reviewer
  company@yadra.demo  company admin of Nexa Mobile
  branch@yadra.demo   branch admin of Nexa Mobile - Oran
"""
import random
from datetime import datetime, timedelta

from .extensions import bcrypt, db
from .models import (utcnow, ADMIN, BRANCH_ADMIN, COMPANY_ADMIN, CRITERIA, ROLE_NAMES, USER, Branch, Category, Company,
                     CompanyRegistration, CompanyVisit, Flag, Guest, Like, Response, Review, Role, User)

DEMO_PASSWORD = "Demo1234"

CATEGORIES = [("Telecom", "signal"), ("E-commerce", "shopping-bag"), ("Food delivery", "utensils"),
              ("Banking", "landmark"), ("Transport", "bus"), ("Electronics", "cpu"), ("Travel", "plane"),
              ("Healthcare", "heart-pulse")]

COMPANIES = [
    ("Nexa Mobile", "Telecom", "Mobile plans, fibre internet and prepaid top-ups across the country.", True,
     ["Algiers Centre", "Oran", "Constantine"]),
    ("Sahel Telecom", "Telecom", "Budget mobile operator focused on data bundles for students.", False, ["Blida"]),
    ("Souk Express", "E-commerce", "Online marketplace for electronics, home and fashion with cash on delivery.",
     True, []),
    ("Kasbah Market", "E-commerce", "Curated local crafts and home decor shipped nationwide.", False, []),
    ("Tajine Go", "Food delivery", "Restaurant delivery app covering the major cities, open late.", True,
     ["Algiers", "Annaba"]),
    ("Couscous Club", "Food delivery", "Home-cooked meal subscriptions delivered weekly.", False, []),
    ("Atlas Bank", "Banking", "Retail bank with a mobile app, cards and small-business loans.", True,
     ["Hydra", "Setif"]),
    ("Medina Pay", "Banking", "Digital wallet for bill payments and peer-to-peer transfers.", False, []),
    ("Rihla Bus", "Transport", "Intercity coach network with online seat booking.", True, ["Tizi Ouzou"]),
    ("Volta Electronics", "Electronics", "Phones, laptops and repairs with an in-store warranty desk.", False,
     ["Bab Ezzouar"]),
    ("Sahara Trips", "Travel", "Guided desert tours and domestic flight packages.", True, []),
    ("Shifa Clinics", "Healthcare", "Network of outpatient clinics with online appointment booking.", True,
     ["El Biar", "Bejaia"]),
]

FIRST = ["Amine", "Yasmine", "Karim", "Lina", "Walid", "Sara", "Nassim", "Imane", "Rayan", "Meriem", "Sofiane",
         "Ines", "Bilal", "Aya", "Mehdi", "Nour", "Hamza", "Rania", "Anis", "Lydia", "Islem", "Dounia"]
LAST = ["B.", "K.", "M.", "H.", "D.", "S.", "A.", "Z.", "T.", "R."]
CITIES = ["Algiers", "Oran", "Constantine", "Annaba", "Blida", "Setif", "Bejaia", "Tlemcen", "Batna"]

POSITIVE = [
    ("Smooth from start to finish", "The whole process was quick and the staff explained everything clearly. I would happily recommend them."),
    ("Better than expected", "Prices are fair and the quality is consistent. Delivery arrived a day earlier than promised."),
    ("Great customer service", "I had an issue with my order and support solved it in a few minutes, very polite team."),
    ("Reliable and easy to use", "The app is simple, payments work every time and I always know where my order is."),
    ("Excellent value", "Good quality for the price and the agents actually listen. I have been a customer for two years now."),
]
MIXED = [
    ("Good product, slow support", "The service itself is fine but reaching customer support took several days."),
    ("Decent but could improve", "Prices are correct, but the app crashes sometimes and the delivery window is too wide."),
    ("Average experience", "Nothing bad, nothing exceptional. Waiting time at the branch was long on a weekday."),
]
NEGATIVE = [
    ("Disappointing", "My order arrived late and damaged, and nobody answered my complaint for a week."),
    ("Hidden fees", "The price shown online did not match what I paid. Customer service could not explain the difference."),
    ("Would not recommend", "Rude staff at the counter and the problem I came for is still not solved."),
]
REPLIES = [
    "Thank you for your feedback, we are glad the experience met your expectations!",
    "We are sorry about this. Our team has contacted you by phone to fix the problem.",
    "Thanks for taking the time to write this. We have shared your comments with the branch manager.",
    "We apologise for the delay. Please send us your order number so we can follow up personally.",
]
TAGS = ["fast delivery", "friendly staff", "good prices", "app", "support", "waiting time", "quality", "refund"]


SENTENCES = {
    "good": ["The staff explained everything clearly.", "Delivery arrived a day earlier than promised.",
             "Prices are fair for the quality you get.", "The app is simple and payments always go through.",
             "Support answered my message within minutes.", "The branch was clean and the queue moved fast.",
             "They called me back exactly when they said they would.", "Packaging was careful and nothing was damaged.",
             "I got a refund without having to argue.", "Opening hours are convenient for people who work."],
    "mixed": ["The service itself is fine, but support is slow to answer.", "The app crashes from time to time.",
              "The delivery window is too wide to plan around.", "Waiting time at the branch was long on a weekday.",
              "Prices went up recently without much explanation.", "Staff were friendly but did not know the answer.",
              "It works, but the website is confusing to navigate."],
    "bad": ["My order arrived late and damaged.", "Nobody answered my complaint for a week.",
            "The price shown online did not match what I paid.", "The person at the counter was rude.",
            "I was charged twice and still wait for the refund.", "The product stopped working after a few days.",
            "I was sent from one office to another without a solution."],
}
CLOSERS = {"good": ["I recommend them.", "I will order again.", "Very satisfied overall.", ""],
           "mixed": ["Decent, but there is room to improve.", "I might try again.", ""],
           "bad": ["I would not recommend them.", "Very disappointing.", "I switched to a competitor.", ""]}


def review_text(overall):
    tone = "good" if overall >= 4 else "mixed" if overall == 3 else "bad"
    titles = {"good": POSITIVE, "mixed": MIXED, "bad": NEGATIVE}[tone]
    title = random.choice(titles)[0]
    body = random.sample(SENTENCES[tone], k=2)
    if tone == "mixed":
        body[0] = random.choice(SENTENCES["good"])
    closer = random.choice(CLOSERS[tone])
    return title, " ".join(body + ([closer] if closer else []))


def _stars(base):
    return max(1, min(5, round(random.gauss(base, 0.7))))


def seed_if_empty():
    if Role.query.first():
        return
    seed()


def seed():
    random.seed(7)
    now = utcnow()
    for rid, name in ROLE_NAMES.items():
        db.session.add(Role(id=rid, name=name))
    cats = {}
    for name, icon in CATEGORIES:
        cats[name] = Category(name=name, icon=icon)
        db.session.add(cats[name])
    db.session.flush()

    pw = bcrypt.generate_password_hash(DEMO_PASSWORD).decode()
    companies, branches = [], {}
    for i, (name, cat, desc, verified, branch_names) in enumerate(COMPANIES):
        slug = name.lower().replace(" ", "")
        c = Company(name=name, email=f"contact@{slug}.example", phone=f"+213 21 {40 + i:02d} {10 + i:02d} {20 + i:02d}",
                    description=desc, website=f"https://{slug}.example", category=cats[cat].id, verified=verified,
                    address=f"{random.randint(1, 120)} Rue Didouche Mourad, Algiers",
                    social_links=f"https://social.example/{slug}",
                    created_at=now - timedelta(days=380 + 30 * i + random.randint(0, 20)))
        db.session.add(c)
        db.session.flush()
        companies.append(c)
        branches[c.id] = []
        for b in branch_names:
            br = Branch(company_id=c.id, name=f"{name} - {b}", email=f"{b.lower().replace(' ', '')}@{slug}.example",
                        phone=f"+213 {random.randint(21, 49)} {random.randint(10, 99)} {random.randint(10, 99)} 00",
                        address=f"{b}")
            db.session.add(br)
            db.session.flush()
            branches[c.id].append(br)

    nexa = companies[0]
    oran = next(b for b in branches[nexa.id] if b.name.endswith("Oran"))
    demo = [
        User(email="admin@yadra.demo", name="Platform Admin", role=ADMIN, password=pw, city="Algiers"),
        User(email="user@yadra.demo", name="Yasmine K.", role=USER, password=pw, city="Algiers"),
        User(email="company@yadra.demo", name="Nexa Mobile admin", role=COMPANY_ADMIN, company_id=nexa.id, password=pw),
        User(email="branch@yadra.demo", name="Nexa Oran admin", role=BRANCH_ADMIN, company_id=nexa.id,
             branch_id=oran.id, password=pw),
    ]
    for u in demo:
        u.created_at = now - timedelta(days=300)
        db.session.add(u)
    reviewers = [demo[1]]
    for i in range(70):
        u = User(email=f"reviewer{i}@yadra.demo", name=f"{random.choice(FIRST)} {random.choice(LAST)}", role=USER,
                 password=pw, city=random.choice(CITIES),
                 created_at=now - timedelta(days=random.randint(5, 360)))
        u.last_login = u.created_at + timedelta(days=random.randint(0, max(1, (now - u.created_at).days)))
        reviewers.append(u)
        db.session.add(u)
    reviewers[-1].banned = True
    db.session.flush()

    quality = {c.id: random.uniform(2.6, 4.6) for c in companies}
    quality[nexa.id] = 3.9
    staff = {c.id: [u for u in demo if u.company_id == c.id] for c in companies}
    reviews = []
    for c in companies:
        authors = random.sample(reviewers[:-1], k=random.randint(12, 26))
        for u in authors:
            base = quality[c.id] + random.uniform(-0.4, 0.4)
            overall = _stars(base)
            title, text = review_text(overall)
            created = now - timedelta(days=random.randint(1, 360), hours=random.randint(0, 23))
            br = random.choice(branches[c.id]) if branches[c.id] and random.random() < 0.7 else None
            r = Review(user_id=u.id, company_id=c.id, branch_id=br.id if br else None, title=title, description=text,
                       rating=overall, is_anonymous=random.random() < 0.12,
                       tags=",".join(random.sample(TAGS, k=random.randint(0, 3))), created_at=created,
                       date_of_experience=(created - timedelta(days=random.randint(0, 20))).date().isoformat(),
                       **{k: _stars(base) for k in CRITERIA})
            db.session.add(r)
            reviews.append(r)
    db.session.flush()

    for r in reviews:
        if random.random() < 0.45:
            responder = staff.get(r.company_id) or []
            author_id = responder[0].id if responder else None
            if author_id is None:
                # Companies without a demo account still get replies from an implicit company admin.
                ca = User.query.filter_by(company_id=r.company_id, role=COMPANY_ADMIN).first()
                if not ca:
                    company = db.session.get(Company, r.company_id)
                    ca = User(email=f"admin@{company.name.lower().replace(' ', '')}.example",
                              name=f"{company.name} team", role=COMPANY_ADMIN, company_id=company.id, password=pw,
                              created_at=company.created_at, last_login=now - timedelta(days=random.randint(0, 20)))
                    db.session.add(ca)
                    db.session.flush()
                author_id = ca.id
            reply = REPLIES[1] if r.rating <= 2 else REPLIES[0] if r.rating >= 4 else random.choice(REPLIES[2:])
            db.session.add(Response(review_id=r.id, user_id=author_id, description=reply,
                                    created_at=r.created_at + timedelta(hours=random.randint(2, 96))))
        for liker in random.sample(reviewers, k=random.randint(0, 6)):
            if liker.id != r.user_id:
                db.session.add(Like(review_id=r.id, user_id=liker.id))

    nexa_low = [r for r in reviews if r.company_id == nexa.id and r.rating <= 3][:3]
    for r in nexa_low[:2]:
        db.session.add(Flag(review_id=r.id, user_id=demo[2].id, flagged_at=now - timedelta(days=2),
                            description="This customer never had an account with us; the order number does not exist."))
    other_low = [r for r in reviews if r.company_id != nexa.id and r.rating <= 2][:2]
    for r in other_low:
        ca = User.query.filter_by(company_id=r.company_id, role=COMPANY_ADMIN).first()
        if ca:
            db.session.add(Flag(review_id=r.id, user_id=ca.id, flagged_at=now - timedelta(days=1),
                                description="The review contains insulting language towards our staff."))

    db.session.add(CompanyRegistration(name="Zellige Home", contact_name="Samira Belkacem", email="hello@zellige.example",
                                       admin_email="owner@zellige.example", category=cats["E-commerce"].id,
                                       description="Handmade ceramic tiles and home decor from Tlemcen workshops.",
                                       website="https://zellige.example", address="Tlemcen", phone="+213 43 21 10 10",
                                       social_links="https://social.example/zellige"))
    db.session.add(CompanyRegistration(name="Ferry Line DZ", contact_name="Mourad Haddad", email="contact@ferryline.example",
                                       admin_email="ops@ferryline.example", category=cats["Travel"].id,
                                       description="Ferry crossings between Algiers, Oran and Marseille with online check-in.",
                                       website="https://ferryline.example", address="Port of Algiers", phone="+213 21 70 70 70",
                                       social_links="https://social.example/ferryline"))

    for u in reviewers:
        for c in random.sample(companies, k=random.randint(1, 5)):
            db.session.add(CompanyVisit(company_id=c.id, user_id=u.id,
                                        visited_at=now - timedelta(days=random.randint(0, 420),
                                                                   hours=random.choice([2, 9, 11, 13, 14, 18, 19, 20, 21, 22]))))
            c.visits += random.randint(1, 30)
    weights = [quality[c.id] for c in companies]
    for _ in range(260):
        g = Guest(created_at=now - timedelta(days=random.randint(0, 420)))
        db.session.add(g)
        db.session.flush()
        for c in set(random.choices(companies, weights=weights, k=random.randint(1, 3))):
            when = g.created_at.replace(hour=random.choice([8, 10, 12, 13, 17, 19, 20, 21, 22, 23]))
            db.session.add(CompanyVisit(company_id=c.id, guest_id=g.id, visited_at=when))
            c.visits += 1
    db.session.commit()
