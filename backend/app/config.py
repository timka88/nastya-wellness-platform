from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=("../.env", ".env"), extra="ignore")

    app_name: str = "Nastya Wellness Platform API"
    database_url: str = "sqlite:///./data/wellness.db"
    cors_origins: str = "*"
    admin_api_key: str = "change-me-in-production"
    bot_internal_secret: str = "change-me-bot-secret"
    telegram_bot_token: str = ""
    admin_telegram_id: str = ""
    admin_telegram_ids: str = ""
    admin_telegram_usernames: str = ""
    yclients_webhook_secret: str = ""
    payment_webhook_secret: str = ""

    def admin_id_set(self) -> set[int]:
        ids: set[int] = set()
        raw = ",".join([self.admin_telegram_id, self.admin_telegram_ids])
        for part in raw.split(","):
            clean = part.strip()
            if clean.isdigit():
                ids.add(int(clean))
        return ids

    def admin_username_set(self) -> set[str]:
        names: set[str] = set()
        for part in self.admin_telegram_usernames.split(","):
            clean = part.strip().lstrip("@").lower()
            if clean:
                names.add(clean)
        return names

    def is_admin_identity(self, telegram_user_id: int | None, telegram: str | None) -> bool:
        if telegram_user_id is not None and telegram_user_id in self.admin_id_set():
            return True
        if telegram:
            clean_tg = telegram.strip().lstrip("@").lower()
            if clean_tg and clean_tg in self.admin_username_set():
                return True
        return False


settings = Settings()
