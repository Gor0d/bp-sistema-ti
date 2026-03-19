from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import select, func, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import hash_senha, require_admin
from app.database import get_db
from app.models import LogAtividade, Usuario

router = APIRouter(prefix="/admin", tags=["Admin"])


# ─── Schemas ──────────────────────────────────────────────────────────────────
class UsuarioCreate(BaseModel):
    username: str
    nome: str
    senha: str
    role: str = "user"  # "admin" | "user"


class UsuarioUpdate(BaseModel):
    nome: Optional[str] = None
    senha: Optional[str] = None
    role: Optional[str] = None
    ativo: Optional[bool] = None


class UsuarioOut(BaseModel):
    id: str
    username: str
    nome: str
    role: str
    ativo: bool
    criado_em: datetime
    ultimo_acesso: Optional[datetime]

    class Config:
        from_attributes = True


class LogOut(BaseModel):
    id: int
    username: Optional[str]
    acao: str
    detalhes: Optional[str]
    ip: Optional[str]
    criado_em: datetime

    class Config:
        from_attributes = True


# ─── Usuários ─────────────────────────────────────────────────────────────────
@router.get("/usuarios", response_model=list[UsuarioOut])
async def listar_usuarios(
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Usuario).order_by(Usuario.criado_em))
    return result.scalars().all()


@router.post("/usuarios", response_model=UsuarioOut, status_code=201)
async def criar_usuario(
    payload: UsuarioCreate,
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    # Verifica duplicidade
    existing = await db.execute(select(Usuario).where(Usuario.username == payload.username))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Username já existe")

    if payload.role not in ("admin", "user"):
        raise HTTPException(status_code=400, detail="role deve ser 'admin' ou 'user'")

    user = Usuario(
        username=payload.username,
        nome=payload.nome,
        senha_hash=hash_senha(payload.senha),
        role=payload.role,
        deve_trocar_senha=True,  # força troca no primeiro acesso
    )
    db.add(user)
    db.add(LogAtividade(
        usuario_id=admin.id,
        username=admin.username,
        acao="criar_usuario",
        detalhes=f"Criou usuário '{payload.username}' com role '{payload.role}'",
    ))
    await db.commit()
    await db.refresh(user)
    return user


@router.put("/usuarios/{usuario_id}", response_model=UsuarioOut)
async def atualizar_usuario(
    usuario_id: str,
    payload: UsuarioUpdate,
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Usuario).where(Usuario.id == usuario_id))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    if payload.nome is not None:
        user.nome = payload.nome
    if payload.senha is not None:
        user.senha_hash = hash_senha(payload.senha)
    if payload.role is not None:
        if payload.role not in ("admin", "user"):
            raise HTTPException(status_code=400, detail="role deve ser 'admin' ou 'user'")
        user.role = payload.role
    if payload.ativo is not None:
        user.ativo = payload.ativo

    db.add(LogAtividade(
        usuario_id=admin.id,
        username=admin.username,
        acao="atualizar_usuario",
        detalhes=f"Atualizou usuário '{user.username}'",
    ))
    await db.commit()
    await db.refresh(user)
    return user


# ─── Logs ─────────────────────────────────────────────────────────────────────
@router.get("/logs", response_model=list[LogOut])
async def listar_logs(
    limite: int = Query(100, le=500),
    acao: Optional[str] = None,
    username: Optional[str] = None,
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    q = select(LogAtividade).order_by(desc(LogAtividade.criado_em)).limit(limite)
    if acao:
        q = q.where(LogAtividade.acao == acao)
    if username:
        q = q.where(LogAtividade.username == username)
    result = await db.execute(q)
    return result.scalars().all()


@router.get("/stats")
async def stats(admin=Depends(require_admin), db: AsyncSession = Depends(get_db)):
    total_usuarios = await db.execute(select(func.count()).select_from(Usuario).where(Usuario.ativo == True))
    total_logs_hoje = await db.execute(
        select(func.count()).select_from(LogAtividade).where(
            func.date(LogAtividade.criado_em) == func.date(func.now())
        )
    )
    return {
        "total_usuarios_ativos": total_usuarios.scalar(),
        "acoes_hoje": total_logs_hoje.scalar(),
    }
