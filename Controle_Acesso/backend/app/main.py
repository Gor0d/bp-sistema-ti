"""
Ponto de entrada da aplicação FastAPI.
Inicializa o banco, agenda o polling Oracle e registra os routers.
"""
import logging
from contextlib import asynccontextmanager

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.auth import hash_senha
from app.config import settings
from app.database import AsyncSessionLocal, engine, Base
from app.models import Usuario
from app.oracle_sync import sync_leitos, expirar_autorizados
from app.routers import autorizados, leitos, ws
from app.routers import auth_router, admin
from sqlalchemy import select, text

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


async def _run_migrations():
    """
    Aplica migrações incrementais sem apagar dados.
    Cada bloco verifica se a coluna/índice já existe antes de criar.
    Adicione aqui qualquer ALTER TABLE futuro.
    """
    async with engine.begin() as conn:
        # ── autorizado ────────────────────────────────────────────────────────
        colunas = {row[1] for row in (await conn.execute(text("PRAGMA table_info(autorizado)"))).fetchall()}

        if "valido_ate" not in colunas:
            await conn.execute(text("ALTER TABLE autorizado ADD COLUMN valido_ate DATETIME"))
            logger.info("Migração: coluna 'valido_ate' adicionada à tabela 'autorizado'.")

        if "atualizado_em" not in colunas:
            await conn.execute(text(
                "ALTER TABLE autorizado ADD COLUMN atualizado_em DATETIME DEFAULT CURRENT_TIMESTAMP"
            ))
            logger.info("Migração: coluna 'atualizado_em' adicionada à tabela 'autorizado'.")

        if "cadastrado_por" not in colunas:
            await conn.execute(text("ALTER TABLE autorizado ADD COLUMN cadastrado_por VARCHAR(100)"))
            logger.info("Migração: coluna 'cadastrado_por' adicionada à tabela 'autorizado'.")

        if "observacao" not in colunas:
            await conn.execute(text("ALTER TABLE autorizado ADD COLUMN observacao VARCHAR(500)"))
            logger.info("Migração: coluna 'observacao' adicionada à tabela 'autorizado'.")

        # ── usuario ───────────────────────────────────────────────────────────
        colunas_usr = {row[1] for row in (await conn.execute(text("PRAGMA table_info(usuario)"))).fetchall()}

        if "ultimo_acesso" not in colunas_usr:
            await conn.execute(text("ALTER TABLE usuario ADD COLUMN ultimo_acesso DATETIME"))
            logger.info("Migração: coluna 'ultimo_acesso' adicionada à tabela 'usuario'.")

        if "deve_trocar_senha" not in colunas_usr:
            await conn.execute(text("ALTER TABLE usuario ADD COLUMN deve_trocar_senha INTEGER DEFAULT 0"))
            logger.info("Migração: coluna 'deve_trocar_senha' adicionada à tabela 'usuario'.")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Cria tabelas se não existirem
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Tabelas verificadas/criadas.")

    # Aplica migrações incrementais (preserva dados existentes)
    await _run_migrations()

    # Seed: cria usuário admin padrão se não existir nenhum
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(Usuario))
        if result.scalars().first() is None:
            admin_user = Usuario(
                username="admin",
                nome="Administrador",
                senha_hash=hash_senha("admin123"),
                role="admin",
            )
            session.add(admin_user)
            await session.commit()
            logger.info("Usuário admin criado. Login: admin / Senha: admin123 (altere após primeiro acesso)")

    # Primeira sincronização ao iniciar
    await sync_leitos()

    # Agenda polling Oracle
    scheduler.add_job(
        sync_leitos,
        trigger="interval",
        seconds=settings.ORACLE_POLL_INTERVAL,
        id="oracle_sync",
    )
    scheduler.add_job(
        expirar_autorizados,
        trigger="interval",
        minutes=10,
        id="expirar_autorizados",
    )
    scheduler.start()
    logger.info(
        "Polling Oracle agendado a cada %d segundos.", settings.ORACLE_POLL_INTERVAL
    )

    yield

    scheduler.shutdown()
    await engine.dispose()


app = FastAPI(
    title="Controle de Acesso — Visitas e Acompanhantes",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(admin.router)
app.include_router(leitos.router)
app.include_router(autorizados.router)
app.include_router(ws.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
