from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Nastya Wellness Platform API"
    database_url: str = "sqlite:///./data/wellness.db"
    cors_origins: str = "http://localhost:5173,http://localhost:3000,http://localhost:8080"
    admin_api_key: str = "change-me-in-production"
    bot_internal_secret: str = "change-me-bot-secret"
    yclients_webhook_secret: str = ""
    payment_webhook_secret: str = ""


settings = Settings()
