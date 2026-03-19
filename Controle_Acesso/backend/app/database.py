"""
Gerencia as duas conexões de banco:
  - SQLite local: banco próprio do sistema (async via SQLAlchemy)
  - Oracle MV:    somente leitura, síncrono (python-oracledb thick mode)
"""
import os
import oracledb

from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase

from app.config import settings

# Thick mode — inicializado após carregar settings (que lê o .env corretamente)
if settings.ORACLE_INSTANT_CLIENT and os.path.isdir(settings.ORACLE_INSTANT_CLIENT):
    oracledb.init_oracle_client(lib_dir=settings.ORACLE_INSTANT_CLIENT)

# ─── SQLite (banco local, sem instalação) ─────────────────────────────────────
engine = create_async_engine(
    settings.database_url,
    echo=False,
    connect_args={"check_same_thread": False},
)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_db() -> AsyncSession:
    async with AsyncSessionLocal() as session:
        yield session


# ─── Oracle MV (thick mode com Instant Client) ───────────────────────────────
def get_oracle_connection() -> oracledb.Connection:
    """
    Retorna uma conexão síncrona com o Oracle MV.
    Usar dentro de run_in_executor para não bloquear o event loop.
    """
    return oracledb.connect(
        user=settings.ORACLE_USER,
        password=settings.ORACLE_PASSWORD,
        dsn=settings.ORACLE_DSN,
    )
