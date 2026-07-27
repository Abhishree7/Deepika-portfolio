---
name: Deepika Portfolio Railway
overview: Build a greenfield professional academic site for Dr. Potluri Jaya Deepika as a Vite/React frontend + FastAPI backend + PostgreSQL stack, with a password-protected admin dashboard for all content and media, deployed as two Railway services plus a managed Postgres database.
todos:
  - id: scaffold
    content: "Scaffold monorepo: FastAPI backend + Vite React frontend, env examples, README"
    status: pending
  - id: backend-core
    content: Models, Alembic, JWT auth, public/admin APIs, file upload + static /uploads
    status: pending
  - id: frontend-public
    content: "Public pages: Home, Research, Conferences, Blog, Contact + design system"
    status: pending
  - id: admin-dashboard
    content: Admin login and CRUD UI for all sections including image uploads
    status: pending
  - id: seed-content
    content: Seed admin user and default Home/Contact content from provided copy
    status: pending
  - id: railway-deploy
    content: Railway service configs, volume mount, env checklist, deploy docs
    status: pending
isProject: false
---

# Deepika Portfolio — Vite + FastAPI on Railway

## Architecture

```mermaid
flowchart LR
  Browser --> Frontend["Frontend Vite React"]
  Frontend --> API["Backend FastAPI"]
  Admin["Admin Dashboard"] --> API
  API --> DB[(PostgreSQL)]
  API --> Volume["Railway Volume /uploads"]
```

Monorepo layout:

```
deepika-portfolio/
  frontend/          # Vite + React + TypeScript
  backend/           # FastAPI + SQLAlchemy + Alembic
  README.md
```

**Railway services (3):**
1. `frontend` — static build served via Nginx or `serve`, env `VITE_API_URL` pointing at the API
2. `backend` — FastAPI (Uvicorn), attached **persistent volume** at `/data/uploads` for images
3. `Postgres` — Railway managed PostgreSQL

**Auth (single admin):** JWT login with one seeded user from env (`ADMIN_EMAIL`, `ADMIN_PASSWORD`). No public registration. Admin UI at `/admin`.

---

## Public site sections

| Route | Purpose |
|-------|---------|
| `/` | Home: name, credentials, tagline, welcome text, areas of interest |
| `/research` | Publications with title, authors/venue notes, external link |
| `/conferences` | Three tabs/sections: Posters, Oral presentations, Conferences attended — each item can include title, date, venue, description, images |
| `/blog` | Two columns/filters: **Clinical cases** and **Stories of healing** |
| `/contact` | Email, phone, location, optional social/professional links |

Visual direction (frontend design): calm clinical-academic look — deep teal/ink + soft paper tones, expressive serif for name/headlines + clean sans for body (e.g. Fraunces + Source Sans 3). Motion: subtle hero fade/slide, section reveal on scroll, light nav underline. Avoid purple gradients / cream-terracotta cliché.

---

## Data model (Postgres)

Core tables (SQLAlchemy):

- **`admins`** — id, email, password_hash (bcrypt)
- **`site_content`** — key/value (or typed columns) for Home copy: `full_name`, `credentials`, `tagline`, `welcome_text`, `areas_of_interest` (JSON array)
- **`publications`** — title, description, url, year, sort_order, published
- **`conferences`** — type enum (`poster` | `oral` | `attended`), title, event_name, date, location, description, sort_order, published
- **`conference_images`** — conference_id, file_path, caption, sort_order
- **`blog_posts`** — type enum (`case` | `healing_story`), title, slug, body (Markdown/HTML), cover_image, published_at, published
- **`contact_info`** — email, phone, address, linkedin_url, other_links (JSON)
- **`media_assets`** (optional shared) — path, alt, uploaded_at for blog/home images

All public list endpoints return only `published=true` items. Admin endpoints return everything.

---

## Backend (FastAPI)

Stack: FastAPI, SQLAlchemy 2, Alembic, Pydantic v2, python-jose/PyJWT, passlib/bcrypt, python-multipart for uploads.

**API surface (sketch):**

- `POST /api/auth/login` → JWT
- `GET /api/public/home`, `publications`, `conferences?type=`, `blog?type=`, `contact`
- Admin (Bearer JWT): full CRUD for each resource + `POST /api/admin/upload` → saves to volume, returns URL path
- CORS allowed for frontend Railway domain (and localhost in dev)

**Uploads:** files written under `/data/uploads/...`; served via `StaticFiles` mount at `/uploads`. Volume persists across deploys.

**Seed:** on first boot (or Alembic + seed script), create Deepika admin from env if missing; seed empty/default Home + Contact rows so the public site never 404s.

---

## Frontend (Vite + React)

- React Router for public pages + `/admin/*`
- TanStack Query for data fetching
- Simple form UI for admin (React Hook Form)
- Markdown rendering for blog bodies (e.g. `react-markdown`)
- Auth: store JWT in `localStorage` (or httpOnly cookie via proxy — localStorage is fine for single-admin personal site); protect `/admin` routes

**Admin dashboard pages:**
- Login
- Home editor
- Publications (list + add/edit/delete + link field)
- Conferences (filter by type; image upload per item)
- Blog (toggle Case vs Healing story; rich text or Markdown)
- Contact editor
- Logout

---

## Railway deployment

1. Create project → add **PostgreSQL** plugin → copy `DATABASE_URL`
2. Deploy **backend** from `backend/`  
   - Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`  
   - Env: `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CORS_ORIGINS`  
   - Mount volume → `/data`
3. Deploy **frontend** from `frontend/`  
   - Build: `npm run build`  
   - Env at build time: `VITE_API_URL=https://<backend>.up.railway.app`  
   - Serve `dist/` (Nixpacks/`serve` or static site config)
4. Point a custom domain (optional) at the frontend service; keep API on its Railway URL or subdomain `api.`

Local dev: Docker Compose optional later; for v1, `uvicorn` + `npm run dev` with `.env` files.

---

## Implementation order

1. Scaffold monorepo (`backend/`, `frontend/`), deps, env examples
2. Backend: DB models, Alembic, auth, public + admin routes, upload + static mount
3. Frontend: public layout + 5 pages wired to public API (with sensible empty states)
4. Admin UI: login + CRUD for all sections including image upload
5. Seed defaults matching the provided Home copy
6. Railway configs (`railway.toml` or docs in README), volume + env checklist
7. Smoke-test: login → edit home → add publication/conference/blog → verify public pages

---

## Out of scope (v1)

- Multi-user roles / invitations
- Comments, newsletter, analytics
- Sanity/Strapi (custom admin keeps Railway + ownership simple)
- CDN (volume is enough for low traffic; can move to S3/R2 later)
