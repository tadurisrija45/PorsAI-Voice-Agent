import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

    PROJECT_NAME: str = "Sunrise Salon – AI Voice Receptionist"
    API_V1_STR: str = "/api"
    
    # Database URL: Defaults to local SQLite file for immediate out-of-the-box local testing,
    # or PostgreSQL in Docker / Production.
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "sqlite:///./sunrise_salon.db"
    )

    # Salon Rules
    SALON_NAME: str = "Sunrise Salon"
    SALON_TIMEZONE: str = "Asia/Kolkata"
    APPOINTMENT_DURATION_MINUTES: int = 30
    CANCELLATION_MIN_HOURS_BEFORE: int = 2
    
    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173"

    @property
    def cors_origins(self) -> List[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]

settings = Settings()
