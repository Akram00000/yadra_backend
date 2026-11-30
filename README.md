# Yadra: multi-criteria company reviews

Yadra is a review platform where people rate companies on five criteria (product quality, price, delivery speed, ease of use and customer service), companies answer publicly, and administrators moderate reported reviews.

The repository contains the whole product:

| Folder | What it is |
| --- | --- |
| `backend/` | Flask REST API (SQLAlchemy, JWT auth, role-based access, analytics), with tests and fictional demo data |
| `frontend/` | Public site in React + TypeScript + Tailwind: search, company pages, reviews, replies, business dashboard |
| `dashboard/` | Admin dashboard in React + Recharts + Ant Design: platform statistics, company validation, users, moderation |

[Case study and live demo](https://portfolio-main-akram00000s-projects.vercel.app/work/yadra)

## Features

- **Multi-criteria reviews:** an overall rating plus five criteria, tags, date of experience, optional anonymity; one review per company or branch per person.
- **Company pages:** rating distribution, per-criterion averages, response rate and typical reply time, branches, filters (stars, branch) and sorting (recent, helpful, highest, lowest).
- **Replies and helpful votes:** companies and branch managers reply under reviews; readers mark reviews as helpful.
- **Moderation:** company staff report a review with a reason; only an administrator can remove it, from the dashboard's moderation queue.
- **Business dashboard:** rating trend, criteria radar, branch comparison, frequent tags and the queue of reviews waiting for a reply.
- **Admin dashboard:** users and company growth, visitors, activity by weekday and hour, categories, company validation (approve creates the company-admin account), user management and bans.
- **Suggestions:** "people also looked at" from co-visits of signed-in users and anonymous guests.

Roles: `1` platform admin, `2` reviewer, `3` company admin, `4` branch admin.

## Run it

### With Docker (one command)

```bash
docker build -t yadra .
docker run -p 7860:7860 -e JWT_SECRET_KEY=change-me yadra
```

Open http://localhost:7860 (public site) and http://localhost:7860/dashboard (admin dashboard).

### Without Docker

Requirements: Python 3.10+ and Node.js 18+.

```bash
# API (creates backend/yadra.db and seeds demo data on first start)
cd backend
python -m venv .venv && . .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python run.py                                     # http://localhost:5000

# Front ends, in two other terminals (hot reload, /api proxied to Flask)
cd frontend && npm install && npm run dev         # http://localhost:5173
cd dashboard && npm install && npm run dev        # http://localhost:5174/dashboard/
```

To serve everything from Flask instead, run `npm run build` in `frontend/` and `dashboard/`, then `python run.py`.

### Demo accounts

All use the password `Demo1234`:

| Email | Role |
| --- | --- |
| `user@yadra.demo` | Reviewer |
| `company@yadra.demo` | Company admin (Nexa Mobile) |
| `branch@yadra.demo` | Branch admin (Nexa Mobile - Oran) |
| `admin@yadra.demo` | Platform admin, opens the admin dashboard |

Companies, people and reviews in the demo data are fictional. Set `SEED_DEMO_DATA=0` to start with an empty database.

## Configuration

Environment variables (see `.env.example`): `DATABASE_URL` (SQLite by default; any SQLAlchemy URL such as PostgreSQL), `JWT_SECRET_KEY`, `SEED_DEMO_DATA`, `CORS_ORIGINS`, `PORT`.

## Tests

```bash
cd backend && pytest
```

The tests cover browsing, registration and sign-in, reviews and likes, replies, flags and moderation, dashboards and permissions, company registration and bans, and token revocation.

## API overview

| Method and path | Who |
| --- | --- |
| `POST /api/auth/register`, `/login`, `/guest`, `/logout`; `GET/PATCH/DELETE /api/auth/me` | everyone / signed in |
| `GET /api/companies?q=&category=&sort=&verified=` | everyone |
| `GET /api/companies/{id}`, `/{id}/reviews`, `/{id}/suggestions` | everyone |
| `POST /api/reviews`; `DELETE /api/reviews/{id}`; `POST /api/reviews/{id}/like` | reviewers |
| `POST /api/reviews/{id}/responses`; `POST /api/reviews/{id}/flag` | company and branch staff |
| `PATCH /api/companies/{id}`; `POST /api/companies/{id}/branches` | company admin |
| `POST /api/companies/registrations` | everyone (request to join) |
| `GET /api/analytics/company/{id}` | company and branch admins |
| `/api/admin/*`, `/api/moderation/*`, registration decisions, verification | platform admin |

## Tech stack

Python · Flask · SQLAlchemy · Flask-JWT-Extended · marshmallow · pytest · React · TypeScript · Tailwind CSS · Recharts · Ant Design · Framer Motion · Vite · Docker
