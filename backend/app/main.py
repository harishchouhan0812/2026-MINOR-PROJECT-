from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.admin import router as admin_router
from app.api.auth import router as auth_router
from app.api.catalog import router as catalog_router
from app.api.competitions import router as competitions_router
from app.api.dashboard import router as dashboard_router
from app.api.diagnostics import router as diagnostics_router
from app.api.faculty import router as faculty_router
from app.api.goals import router as goals_router
from app.api.growth import router as growth_router
from app.api.insights import router as insights_router
from app.api.mentor import router as mentor_router
from app.api.ranking import router as ranking_router
from app.api.simulator import router as simulator_router
from app.api.students import router as students_router
from app.api.upload import router as upload_router
from app.core.config import get_settings
from app.database.session import SessionLocal
from app.services.bootstrap import init_database

DATASET_DIR = Path(__file__).resolve().parents[2] / "dataset"


@asynccontextmanager
async def lifespan(_: FastAPI):
    db = SessionLocal()
    try:
        init_database(db, DATASET_DIR)
    finally:
        db.close()
    yield


settings = get_settings()
app = FastAPI(
    title=settings.app_name,
    description="Personalized student intelligence platform. Synthetic demo data is fictional.",
    lifespan=lifespan,
)

# Allow all Vercel preview URLs + configured origins
cors_origins = settings.cors_origin_list
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(students_router)
app.include_router(dashboard_router)
app.include_router(insights_router)
app.include_router(diagnostics_router)
app.include_router(goals_router)
app.include_router(mentor_router)
app.include_router(growth_router)
app.include_router(ranking_router)
app.include_router(admin_router)
app.include_router(faculty_router)
app.include_router(catalog_router)
app.include_router(upload_router)
app.include_router(competitions_router)
app.include_router(simulator_router)

# Mount uploads directory for serving profile pictures
UPLOADS_DIR = Path(__file__).resolve().parents[2] / "uploads"
(UPLOADS_DIR / "profile_pictures").mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")


@app.get("/api/health")
def health():
    return {"ok": True, "service": settings.app_name}
