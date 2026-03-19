from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import get_current_user
from app.database import get_db
from app.models import Autorizado, LeitoCache, LogAtividade, Usuario
from app.schemas import AutorizadoCreate, AutorizadoOut, TrocaAcompanhanteCreate
from app.websocket_manager import manager

router = APIRouter(prefix="/autorizados", tags=["Autorizados"])


@router.post("/", response_model=AutorizadoOut, status_code=201)
async def cadastrar(
    payload: AutorizadoCreate,
    db: AsyncSession = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    result = await db.execute(
        select(LeitoCache).where(LeitoCache.cd_leito == payload.cd_leito)
    )
    leito = result.scalar_one_or_none()
    if leito is None:
        raise HTTPException(status_code=404, detail="Leito não encontrado no cache")
    if not leito.ocupado:
        raise HTTPException(status_code=400, detail="Leito não está ocupado no momento")

    autorizado = Autorizado(**payload.model_dump())
    db.add(autorizado)
    db.add(LogAtividade(
        usuario_id=usuario.id, username=usuario.username,
        acao="cadastro_autorizado",
        detalhes=f"{payload.tipo} '{payload.nome}' no leito {payload.cd_leito}",
    ))
    await db.commit()
    await db.refresh(autorizado)

    await manager.broadcast({
        "evento": "novo_autorizado",
        "cd_leito": autorizado.cd_leito,
        "nome": autorizado.nome,
        "tipo": autorizado.tipo,
    })
    return autorizado


@router.post("/trocar", response_model=AutorizadoOut, status_code=201)
async def trocar_acompanhante(payload: TrocaAcompanhanteCreate, db: AsyncSession = Depends(get_db)):
    """Revoga o(s) acompanhante(s) ativo(s) do leito e cadastra o novo."""
    result = await db.execute(
        select(LeitoCache).where(LeitoCache.cd_leito == payload.cd_leito)
    )
    leito = result.scalar_one_or_none()
    if leito is None:
        raise HTTPException(status_code=404, detail="Leito não encontrado")
    if not leito.ocupado:
        raise HTTPException(status_code=400, detail="Leito não está ocupado")

    # Revoga acompanhante específico ou todos os ativos do leito
    if payload.id_anterior:
        result = await db.execute(
            select(Autorizado).where(Autorizado.id == payload.id_anterior, Autorizado.ativo == True)
        )
        ant = result.scalar_one_or_none()
        if ant:
            ant.ativo = False
    else:
        result = await db.execute(
            select(Autorizado).where(
                Autorizado.cd_leito == payload.cd_leito,
                Autorizado.tipo == "acompanhante",
                Autorizado.ativo == True,
            )
        )
        for ant in result.scalars().all():
            ant.ativo = False

    novo = Autorizado(**payload.model_dump(exclude={"id_anterior"}))
    db.add(novo)
    await db.commit()
    await db.refresh(novo)

    await manager.broadcast({
        "evento": "troca_acompanhante",
        "cd_leito": novo.cd_leito,
        "nome": novo.nome,
    })

    return novo


@router.get("/leito/{cd_leito}", response_model=list[AutorizadoOut])
async def listar_por_leito(cd_leito: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Autorizado)
        .where(Autorizado.cd_leito == cd_leito, Autorizado.ativo == True)
        .order_by(Autorizado.criado_em)
    )
    return result.scalars().all()


@router.get("/leito/{cd_leito}/historico", response_model=list[AutorizadoOut])
async def historico_por_leito(
    cd_leito: str,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(get_current_user),
):
    """Retorna todos os autorizados inativos (revogados/expirados) do leito, do mais recente ao mais antigo."""
    result = await db.execute(
        select(Autorizado)
        .where(Autorizado.cd_leito == cd_leito, Autorizado.ativo == False)
        .order_by(Autorizado.atualizado_em.desc())
    )
    return result.scalars().all()


@router.delete("/{autorizado_id}", status_code=204)
async def revogar(autorizado_id: str, db: AsyncSession = Depends(get_db), usuario: Usuario = Depends(get_current_user)):
    result = await db.execute(
        select(Autorizado).where(Autorizado.id == autorizado_id)
    )
    autorizado = result.scalar_one_or_none()
    if autorizado is None:
        raise HTTPException(status_code=404, detail="Autorizado não encontrado")

    autorizado.ativo = False
    db.add(LogAtividade(
        usuario_id=usuario.id, username=usuario.username,
        acao="revogar_autorizado",
        detalhes=f"Revogou autorizado '{autorizado.nome}' do leito {autorizado.cd_leito}",
    ))
    await db.commit()

    await manager.broadcast({
        "evento": "autorizado_revogado",
        "cd_leito": autorizado.cd_leito,
        "id": autorizado_id,
    })
