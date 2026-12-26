from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text
from .config import settings
from .database import Base, SessionLocal, engine
from .routers import auth, cabinet, crm, public
from .seed import seed_initial_data


def _ensure_client_rbac_columns() -> None:
    inspector = inspect(engine)
    if "clients" not in inspector.get_table_names():
        return
    existing = {col["name"] for col in inspector.get_columns("clients")}
    with engine.begin() as conn:
        if "role" not in existing:
            conn.execute(text("ALTER TABLE clients ADD COLUMN role VARCHAR(24) NOT NULL DEFAULT 'client'"))
        if "api_token" not in existing:
            conn.execute(text("ALTER TABLE clients ADD COLUMN api_token VARCHAR(64)"))
            conn.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS ix_clients_api_token ON clients (api_token)"))


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    _ensure_client_rbac_columns()
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


app = FastAPI(title=settings.app_name, lifespan=lifespan)

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip() and o.strip() != "*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(public.router)
app.include_router(auth.router)
app.include_router(cabinet.router)
app.include_router(crm.router)


@app.get("/health")
def health():
    return {"status": "ok"}
