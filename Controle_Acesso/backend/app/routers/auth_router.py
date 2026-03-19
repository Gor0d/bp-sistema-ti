from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import criar_token, get_current_user, verificar_senha
from app.database import get_db
from app.models import LogAtividade, Usuario

router = APIRouter(prefix="/auth", tags=["Auth"])


class LoginPayload(BaseModel):
    username: str
    senha: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    nome: str
    id: str
    deve_trocar_senha: bool = False


@router.post("/login", response_model=TokenOut)
async def login(payload: LoginPayload, request: Request, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Usuario).where(Usuario.username == payload.username, Usuario.ativo == True)
    )
    user = result.scalar_one_or_none()

    if user is None or not verificar_senha(payload.senha, user.senha_hash):
        # Registra tentativa falha sem usuario_id
        db.add(LogAtividade(
            acao="login_falhou",
            detalhes=f"username: {payload.username}",
            ip=request.client.host if request.client else None,
        ))
        await db.commit()
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Usuário ou senha inválidos")

    # Atualiza último acesso
    user.ultimo_acesso = datetime.now(timezone.utc)

    db.add(LogAtividade(
        usuario_id=user.id,
        username=user.username,
        acao="login",
        detalhes=f"Login bem-sucedido",
        ip=request.client.host if request.client else None,
    ))
    await db.commit()

    token = criar_token({"sub": user.id, "role": user.role, "username": user.username})
    return TokenOut(
        access_token=token,
        role=user.role,
        nome=user.nome,
        id=user.id,
        deve_trocar_senha=bool(user.deve_trocar_senha),
    )


@router.get("/me")
async def me(user: Usuario = Depends(get_current_user)):
    return {"id": user.id, "username": user.username, "nome": user.nome, "role": user.role}


class TrocarSenhaPayload(BaseModel):
    senha_atual: str
    nova_senha: str


@router.post("/trocar-senha", status_code=204)
async def trocar_senha(
    payload: TrocarSenhaPayload,
    user: Usuario = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    from app.auth import hash_senha
    if not verificar_senha(payload.senha_atual, user.senha_hash):
        raise HTTPException(status_code=400, detail="Senha atual incorreta")
    if len(payload.nova_senha) < 6:
        raise HTTPException(status_code=400, detail="Nova senha deve ter ao menos 6 caracteres")
    user.senha_hash = hash_senha(payload.nova_senha)
    user.deve_trocar_senha = False
    db.add(LogAtividade(
        usuario_id=user.id, username=user.username,
        acao="trocar_senha", detalhes="Senha alterada pelo próprio usuário",
    ))
    await db.commit()
