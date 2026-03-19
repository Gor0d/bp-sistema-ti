"""
Polling do Oracle MV a cada ORACLE_POLL_INTERVAL segundos.
Sincroniza leitos ocupados com o PostgreSQL local e faz broadcast via WebSocket.

Tabelas consultadas (somente leitura):
  DBAMV.LEITO      - cadastro de leitos
  DBAMV.UNID_INT   - unidades de internação
  DBAMV.ATENDIME   - atendimentos/internações ativas
  DBAMV.PACIENTE   - dados do paciente
"""
import asyncio
import logging
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_oracle_connection, AsyncSessionLocal
from app.models import LeitoCache, Autorizado
from app.websocket_manager import manager

logger = logging.getLogger(__name__)
_executor = ThreadPoolExecutor(max_workers=2)

# ─── Query Oracle ─────────────────────────────────────────────────────────────
QUERY_LEITOS_OCUPADOS = """
    SELECT
        l.CD_LEITO,
        l.DS_LEITO,
        u.CD_UNID_INT,
        u.DS_UNID_INT,
        a.CD_ATENDIMENTO,
        a.CD_PACIENTE,
        p.NM_PACIENTE,
        a.DT_ATENDIMENTO,
        a.SN_RECEBE_VISITA,
        a.SN_ACOMPANHANTE
    FROM
        DBAMV.LEITO       l
        JOIN DBAMV.UNID_INT   u ON u.CD_UNID_INT  = l.CD_UNID_INT
        JOIN DBAMV.ATENDIME   a ON a.CD_LEITO      = l.CD_LEITO
                               AND a.TP_ATENDIMENTO = 'I'
                               AND a.DT_ALTA        IS NULL
        JOIN DBAMV.PACIENTE   p ON p.CD_PACIENTE   = a.CD_PACIENTE
    ORDER BY
        u.DS_UNID_INT, l.DS_LEITO
"""


def _fetch_from_oracle() -> list[dict]:
    """Executa a query no Oracle de forma síncrona (roda em thread separada)."""
    rows = []
    try:
        conn = get_oracle_connection()
        with conn:
            cur = conn.cursor()
            cur.execute(QUERY_LEITOS_OCUPADOS)
            cols = [c[0].lower() for c in cur.description]
            for row in cur.fetchall():
                rows.append(dict(zip(cols, row)))
    except Exception as exc:
        logger.error("Erro ao consultar Oracle MV: %s", exc)
    return rows


async def sync_leitos():
    """
    Sincroniza leitos ocupados do Oracle com o PostgreSQL local.
    Chamado pelo scheduler a cada ORACLE_POLL_INTERVAL segundos.
    """
    loop = asyncio.get_event_loop()
    logger.info("Iniciando sincronização com Oracle MV...")

    # Busca Oracle em thread para não bloquear o event loop
    rows = await loop.run_in_executor(_executor, _fetch_from_oracle)

    if not rows:
        logger.warning("Nenhum dado retornado do Oracle — verifique a conexão.")
        return

    async with AsyncSessionLocal() as session:
        await _reconciliar(session, rows)

    logger.info("Sincronização concluída: %d leitos ocupados.", len(rows))

    # Broadcast para todos os painéis conectados
    await manager.broadcast({"evento": "sync_leitos", "total": len(rows)})


async def _reconciliar(session: AsyncSession, rows: list[dict]):
    """
    Atualiza o cache local:
    - Insere/atualiza leitos presentes no Oracle
    - Marca como desocupados os leitos que sumiram (alta, transferência)
    """
    cd_leitos_oracle = {str(r["cd_leito"]) for r in rows}

    # Busca todos os leitos no cache local
    result = await session.execute(select(LeitoCache))
    cache_atual: dict[str, LeitoCache] = {str(l.cd_leito): l for l in result.scalars()}

    # Marca leitos sem correspondência no Oracle como desocupados
    for cd, leito in cache_atual.items():
        if cd not in cd_leitos_oracle and leito.ocupado:
            leito.ocupado = False
            leito.nm_paciente = None
            leito.cd_atendimento = None
            leito.cd_paciente = None
            leito.dt_internacao = None
            session.add(leito)

    # Insere ou atualiza leitos retornados pelo Oracle
    for r in rows:
        leito = cache_atual.get(str(r["cd_leito"]))
        if leito is None:
            leito = LeitoCache(cd_leito=str(r["cd_leito"]))
            session.add(leito)

        leito.ds_leito = r.get("ds_leito")
        leito.cd_unid_int = r.get("cd_unid_int")
        leito.ds_unid_int = r.get("ds_unid_int")
        leito.cd_atendimento = r.get("cd_atendimento")
        leito.cd_paciente = r.get("cd_paciente")
        leito.nm_paciente = r.get("nm_paciente")
        leito.dt_internacao = r.get("dt_atendimento")
        leito.sn_recebe_visita = r.get("sn_recebe_visita")
        leito.sn_acompanhante = r.get("sn_acompanhante")
        leito.ocupado = True

    await session.commit()


async def expirar_autorizados():
    """Marca como inativos os autorizados com valido_ate expirado."""
    from sqlalchemy import update
    async with AsyncSessionLocal() as session:
        now = datetime.now(timezone.utc)
        await session.execute(
            update(Autorizado)
            .where(Autorizado.ativo == True, Autorizado.valido_ate != None, Autorizado.valido_ate < now)
        )
        await session.commit()
    logger.info("Autorizados expirados marcados como inativos.")
