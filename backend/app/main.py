from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.config import settings
from backend.app.database import engine, Base
from backend.app.seed import seed_database
from backend.app.routers import (
    services_router,
    stylists_router,
    appointments_router,
    voice_router,
    admin_router,
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB tables and seed data
    Base.metadata.create_all(bind=engine)
    seed_database()
    yield

app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for Sunrise Salon AI Voice Receptionist system (PorsAI)",
    version="1.0.0",
    debug=settings.DEBUG,
    lifespan=lifespan
)

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register REST Routers
app.include_router(services_router)
app.include_router(stylists_router)
app.include_router(appointments_router)
app.include_router(voice_router)
app.include_router(admin_router)

@app.get("/health", tags=["System"])
def health_check():
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "environment": settings.ENVIRONMENT,
        "timezone": settings.TIMEZONE,
        "salon": {
            "name": settings.SALON_NAME,
            "location": settings.SALON_LOCATION,
            "hours": f"{settings.SALON_OPENING_HOUR}:00 to {settings.SALON_CLOSING_HOUR}:00",
            "sunday": "Closed",
            "appointment_duration_mins": settings.APPOINTMENT_DURATION_MINUTES
        }
    }

@app.get("/api/v1/ping", tags=["System"])
def ping():
    return {"message": "pong"}
