from pydantic import BaseModel, Field


class BookingCreateRequest(BaseModel):
    slot_id: str
    name: str = Field(min_length=1, max_length=120)
    telegram: str = Field(min_length=2, max_length=80)
    consent_152fz: bool = True


class SelfEmployedPaymentRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    telegram: str = Field(min_length=2, max_length=80)
    email: str = Field(min_length=3, max_length=120)
    method: str = "СБП"
    product_title: str = "Семь утр января: мобильность и дыхание"
    amount: int = 2900


class BotCodeRequest(BaseModel):
    telegram: str
    name: str = "Клиент"
    telegram_user_id: int | None = None
    consent_152fz: bool = True


class AuthVerifyRequest(BaseModel):
    code: str = Field(min_length=6, max_length=6)
    consent_152fz: bool = True


class CheckinCreateRequest(BaseModel):
    client_id: int
    energy: int = Field(ge=1, le=5)
    body_state: str
    note: str = ""


class ClientCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    telegram: str = Field(min_length=2, max_length=80)
    format: str = "Онлайн-доступ"


class NoteCreateRequest(BaseModel):
    text: str = Field(min_length=1, max_length=1000)
