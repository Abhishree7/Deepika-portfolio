from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import get_settings
from app.routers import (
    admin_blog,
    admin_conferences,
    admin_content,
    admin_publications,
    admin_upload,
    auth,
    public,
)
from app.seed.run import run_seed

settings = get_settings()

app = FastAPI(title="Deepika Portfolio API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

uploads_dir = Path(settings.uploads_dir)
uploads_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_dir)), name="uploads")

app.include_router(auth.router)
app.include_router(public.router)
app.include_router(admin_content.router)
app.include_router(admin_publications.router)
app.include_router(admin_conferences.router)
app.include_router(admin_blog.router)
app.include_router(admin_upload.router)


@app.on_event("startup")
def on_startup() -> None:
    run_seed()


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
