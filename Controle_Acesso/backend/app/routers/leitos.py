from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.auth import get_current_user
from app.database import get_db
from app.models import LeitoCache, Usuario
from app.schemas import LeitoOut

router = APIRouter(prefix="/leitos", tags=["Leitos"])


@router.get("/", response_model=list[LeitoOut])
async def listar_leitos(
    apenas_ocupados: bool = Query(True),
    unidade: str = Query(None, description="Filtrar por código de unidade"),
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(get_current_user),
):
    """Retorna leitos com pacientes e autorizados (cache local do Oracle MV)."""
    stmt = (
        select(LeitoCache)
        .options(selectinload(LeitoCache.autorizados))
        .order_by(LeitoCache.ds_unid_int, LeitoCache.ds_leito)
    )
    if apenas_ocupados:
        stmt = stmt.where(LeitoCache.ocupado == True)
    if unidade:
        stmt = stmt.where(LeitoCache.cd_unid_int == unidade)

    result = await db.execute(stmt)
    return result.scalars().all()


@router.get("/{cd_leito}", response_model=LeitoOut)
async def detalhe_leito(cd_leito: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(LeitoCache)
        .where(LeitoCache.cd_leito == cd_leito)
        .options(selectinload(LeitoCache.autorizados))
    )
    leito = result.scalar_one_or_none()
    if leito is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Leito não encontrado")
    return leito
