import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

class Settings(BaseSettings):
    APP_NAME: str = "PorsAI Sunrise Salon"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    PORT: int = 8000
    HOST: str = "127.0.0.1"

    # Salon Domain Rules
    TIMEZONE: str = "Asia/Kolkata"
    SALON_NAME: str = "Sunrise Salon"
    SALON_LOCATION: str = "12 Lake Road, Indiranagar, Bengaluru"
    SALON_OPENING_HOUR: int = 9   # 9 AM
    SALON_CLOSING_HOUR: int = 20  # 8 PM
    APPOINTMENT_DURATION_MINUTES: int = 30
    MIN_CANCELLATION_HOURS: int = 2

    # Database
    DATABASE_URL: str = "sqlite:///./sunrise_salon.db"

    # Security
    SECRET_KEY: str = "sunrise_salon_dev_secret_key_change_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    ADMIN_INITIAL_EMAIL: str = "admin@sunrisesalon.com"
    ADMIN_INITIAL_PASSWORD: str = "AdminSunrise123!"

    # OpenAI & AI Voice
    OPENAI_API_KEY: Optional[str] = ""
    OPENAI_MODEL: str = "gpt-4o"
    LIVEKIT_URL: Optional[str] = ""
    LIVEKIT_API_KEY: Optional[str] = ""
    LIVEKIT_API_SECRET: Optional[str] = ""

    VOICE_AGENT_NAME: str = "Tara"
    VOICE_TTS_MODEL: str = "kokoro"
    VOICE_VAD_MODEL: str = "silero"
    VOICE_LANGUAGE: str = "en-IN"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
