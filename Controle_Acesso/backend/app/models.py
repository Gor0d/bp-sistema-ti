"""
Modelos SQLAlchemy para o PostgreSQL próprio do sistema.
Os dados de leito/paciente são espelhados do Oracle MV a cada polling.
"""
import uuid
from datetime import datetime

from sqlalchemy import String, DateTime, Boolean, ForeignKey, func, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class LeitoCache(Base):
    """
    Espelho local dos leitos ocupados sincronizados do Oracle MV.
    Atualizado a cada ciclo de polling.
    """
    __tablename__ = "leito_cache"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    cd_leito: Mapped[str] = mapped_column(String(20), unique=True, nullable=False, index=True)
    ds_leito: Mapped[str] = mapped_column(String(100), nullable=True)
    cd_unid_int: Mapped[str] = mapped_column(String(20), nullable=True)
    ds_unid_int: Mapped[str] = mapped_column(String(100), nullable=True)
    cd_atendimento: Mapped[str] = mapped_column(String(20), nullable=True)
    cd_paciente: Mapped[str] = mapped_column(String(20), nullable=True)
    nm_paciente: Mapped[str] = mapped_column(String(200), nullable=True)
    dt_internacao: Mapped[datetime] = mapped_column(DateTime, nullable=True)
    sn_recebe_visita: Mapped[str] = mapped_column(String(1), nullable=True)   # S/N do MV
    sn_acompanhante: Mapped[str] = mapped_column(String(1), nullable=True)    # S/N do MV
    ocupado: Mapped[bool] = mapped_column(Boolean, default=False)
    sincronizado_em: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    autorizados: Mapped[list["Autorizado"]] = relationship(
        "Autorizado", back_populates="leito", cascade="all, delete-orphan"
    )


class Autorizado(Base):
    """
    Pessoa autorizada a visitar ou acompanhar o paciente de um leito.
    """
    __tablename__ = "autorizado"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    cd_leito: Mapped[str] = mapped_column(
        String(20), ForeignKey("leito_cache.cd_leito", ondelete="CASCADE"), nullable=False
    )
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    cpf: Mapped[str] = mapped_column(String(14), nullable=False)  # formato: 000.000.000-00
    tipo: Mapped[str] = mapped_column(String(20), nullable=False)  # "acompanhante" | "visita"
    cadastrado_por: Mapped[str] = mapped_column(String(100), nullable=True)
    observacao: Mapped[str] = mapped_column(String(500), nullable=True)
    ativo: Mapped[bool] = mapped_column(Boolean, default=True)
    valido_ate: Mapped[datetime] = mapped_column(DateTime, nullable=True)  # None = sem prazo
    criado_em: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    atualizado_em: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    leito: Mapped["LeitoCache"] = relationship("LeitoCache", back_populates="autorizados")


class Usuario(Base):
    """Usuários do sistema com roles: 'admin' ou 'user'."""
    __tablename__ = "usuario"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    username: Mapped[str] = mapped_column(String(50), unique=True, nullable=False, index=True)
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    senha_hash: Mapped[str] = mapped_column(String(200), nullable=False)
    role: Mapped[str] = mapped_column(String(10), nullable=False, default="user")  # "admin" | "user"
    ativo: Mapped[bool] = mapped_column(Boolean, default=True)
    deve_trocar_senha: Mapped[bool] = mapped_column(Boolean, default=False)
    criado_em: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    ultimo_acesso: Mapped[datetime] = mapped_column(DateTime, nullable=True)

    logs: Mapped[list["LogAtividade"]] = relationship("LogAtividade", back_populates="usuario")


class LogAtividade(Base):
    """Registro de ações dos usuários no sistema."""
    __tablename__ = "log_atividade"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    usuario_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("usuario.id", ondelete="SET NULL"), nullable=True
    )
    username: Mapped[str] = mapped_column(String(50), nullable=True)  # denormalizado p/ histórico
    acao: Mapped[str] = mapped_column(String(50), nullable=False)   # ex: "login", "cadastro_autorizado"
    detalhes: Mapped[str] = mapped_column(String(500), nullable=True)
    ip: Mapped[str] = mapped_column(String(50), nullable=True)
    criado_em: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    usuario: Mapped["Usuario"] = relationship("Usuario", back_populates="logs")
