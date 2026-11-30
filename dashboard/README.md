# Yadra admin dashboard

React dashboard for Yadra platform administrators: statistics, company validation, user management and review moderation. It talks to the Flask API in `../backend` and is served by it at `/dashboard`.

```bash
npm install
npm run dev     # http://localhost:5174/dashboard/ (API proxied to http://127.0.0.1:5000)
npm run build   # dist/, served by Flask at /dashboard
```

Sign in with an administrator account (demo: `admin@yadra.demo` / `Demo1234`). See the main README for the whole project.
