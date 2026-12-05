from backend.app.routers.services import router as services_router
from backend.app.routers.stylists import router as stylists_router
from backend.app.routers.appointments import router as appointments_router
from backend.app.routers.voice import router as voice_router
from backend.app.routers.admin import router as admin_router

__all__ = [
    "services_router",
    "stylists_router",
    "appointments_router",
    "voice_router",
    "admin_router",
]
