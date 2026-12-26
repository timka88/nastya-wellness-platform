from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=("../.env", ".env"), extra="ignore")

    app_name: str = "Nastya Wellness Platform API"
    database_url: str = "sqlite:///./data/wellness.db"
    cors_origins: str = "*"
    admin_api_key: str = "change-me-in-production"
    bot_internal_secret: str = "change-me-bot-secret"
    telegram_bot_token: str = ""
    yclients_webhook_secret: str = ""
    payment_webhook_secret: str = ""


settings = Settings()
