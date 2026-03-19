"""
Utilitários de autenticação: JWT, hash de senha, dependências FastAPI.
"""
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Usuario

# ─── Configurações ────────────────────────────────────────────────────────────
SECRET_KEY = "controle-acesso-hospital-secret-2024"  # troque em produção
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 8  # jornada de trabalho

pwd_context = CryptContext(schemes=["sha256_crypt"], deprecated="auto")
bearer_scheme = HTTPBearer(auto_error=False)


# ─── Senha ────────────────────────────────────────────────────────────────────
def hash_senha(senha: str) -> str:
    return pwd_context.hash(senha)


def verificar_senha(senha: str, hashed: str) -> bool:
    return pwd_context.verify(senha, hashed)


# ─── JWT ──────────────────────────────────────────────────────────────────────
def criar_token(data: dict) -> str:
    payload = data.copy()
    payload["exp"] = datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decodificar_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        return None


# ─── Dependências FastAPI ─────────────────────────────────────────────────────
async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> Usuario:
    exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Não autenticado",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None:
        raise exc

    payload = decodificar_token(credentials.credentials)
    if payload is None:
        raise exc

    user_id: str = payload.get("sub")
    if not user_id:
        raise exc

    result = await db.execute(select(Usuario).where(Usuario.id == user_id, Usuario.ativo == True))
    user = result.scalar_one_or_none()
    if user is None:
        raise exc
    return user


async def require_admin(user: Usuario = Depends(get_current_user)) -> Usuario:
    if user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Acesso restrito a administradores")
    return user
