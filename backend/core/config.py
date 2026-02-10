from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    # App settings
    APP_NAME: str = "AI Music Generator"
    DEBUG: bool = True
    API_V1_PREFIX: str = "/api/v1"

    # Server settings
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # Redis settings
    REDIS_URL: str = "redis://localhost:6379/0"

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./music_generator.db"

    # File storage
    UPLOAD_DIR: Path = Path("./uploads")
    OUTPUT_DIR: Path = Path("./outputs")
    MODELS_DIR: Path = Path("./ai_models")

    # AI Model settings
    MUSICGEN_MODEL: str = "facebook/musicgen-small"
    MAX_GENERATION_DURATION: int = 30  # seconds
    DEFAULT_SAMPLE_RATE: int = 32000

    # Celery settings
    CELERY_BROKER_URL: str = "redis://localhost:6379/0"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/0"

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()

# Create directories if they don't exist
settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
settings.OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
settings.MODELS_DIR.mkdir(parents=True, exist_ok=True)
