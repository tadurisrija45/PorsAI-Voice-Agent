from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.services.seed_data import seed_database
from app.api.services import router as services_router
from app.api.stylists import router as stylists_router
from app.api.appointments import router as appointments_router
from app.api.voice import router as voice_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 1. Startup: Create tables if not present
    Base.metadata.create_all(bind=engine)
    
    # 2. Seed initial data (Anita, Rahul, Kavya + Services)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    
    yield
    # Cleanup on shutdown (if any)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for Sunrise Salon AI Voice Receptionist – Indiranagar, Bengaluru",
    version="1.0.0",
    lifespan=lifespan
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # allow all for local dev & testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Routers
app.include_router(services_router, prefix=settings.API_V1_STR)
app.include_router(stylists_router, prefix=settings.API_V1_STR)
app.include_router(appointments_router, prefix=settings.API_V1_STR)
app.include_router(voice_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "salon": settings.SALON_NAME,
        "status": "online",
        "timezone": settings.SALON_TIMEZONE,
        "docs_url": "/docs"
    }

@app.get("/health")
def healthcheck():
    return {"status": "healthy"}
