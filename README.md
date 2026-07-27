# Dr. Potluri Jaya Deepika — Portfolio

Vite/React frontend + FastAPI backend + PostgreSQL, with a password-protected
admin dashboard for all content and media. Deployed as three Railway services
(frontend, backend, Postgres).

```
deepika-portfolio/
  frontend/   # Vite + React + TypeScript
  backend/    # FastAPI + SQLAlchemy + Alembic
```

## Local development

### Backend

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # edit as needed; default uses local sqlite
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

On first boot the app seeds an admin user from `ADMIN_EMAIL` / `ADMIN_PASSWORD`
and default Home/Contact rows so the public site never 404s.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL, defaults to http://localhost:8000
npm run dev
```

Public site: http://localhost:5173
Admin dashboard: http://localhost:5173/admin (login with `ADMIN_EMAIL` / `ADMIN_PASSWORD`)

## Environment variables

### Backend (`backend/.env`)

| Var | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string (sqlite for local dev) |
| `JWT_SECRET` | Random secret for signing admin session tokens |
| `JWT_ALGORITHM` | Defaults to `HS256` |
| `JWT_EXPIRES_MINUTES` | Token lifetime, defaults to 7 days |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded admin login |
| `CORS_ORIGINS` | Comma-separated allowed origins (frontend URL) |
| `UPLOADS_DIR` | Where uploaded images are written (`/data/uploads` in prod) |

### Frontend (`frontend/.env`)

| Var | Purpose |
|---|---|
| `VITE_API_URL` | Backend base URL, baked in at build time |

## Railway deployment

1. **Create a Railway project** → add the **PostgreSQL** plugin → copy its
   `DATABASE_URL`.
2. **Backend service** — root directory `backend/` (uses `backend/railway.toml`):
   - Env vars: `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
     `CORS_ORIGINS` (set to the frontend's Railway URL), `UPLOADS_DIR=/data/uploads`
   - Attach a **persistent volume** mounted at `/data` (so uploaded images
     survive redeploys)
   - Start command runs `alembic upgrade head` before boot automatically
3. **Frontend service** — root directory `frontend/` (uses `frontend/railway.toml`):
   - Env var (build-time): `VITE_API_URL=https://<backend>.up.railway.app`
   - Build: `npm run build`; serves `dist/` via `serve`
4. Optional: point a custom domain at the frontend service; keep the API on
   its Railway URL or an `api.` subdomain.

### Smoke test after deploy

1. Log in at `/admin` with the seeded admin credentials.
2. Edit Home content, add a publication, a conference item (with an image),
   and a blog post.
3. Verify each shows up correctly on the public pages (`/`, `/research`,
   `/conferences`, `/blog`, `/contact`).

## Out of scope (v1)

- Multi-user roles / invitations
- Comments, newsletter, analytics
- CDN for uploads (the Railway volume is enough for low traffic)
