from datetime import datetime
from typing import Optional
from pydantic import BaseModel, field_validator
import re


# ─── Autorizado ───────────────────────────────────────────────────────────────

class AutorizadoCreate(BaseModel):
    cd_leito: str
    nome: str
    cpf: str
    tipo: str  # "acompanhante" | "visita"
    cadastrado_por: Optional[str] = None
    observacao: Optional[str] = None
    valido_ate: Optional[datetime] = None

    @field_validator("cpf")
    @classmethod
    def valida_cpf(cls, v: str) -> str:
        digits = re.sub(r"\D", "", v)
        if len(digits) != 11:
            raise ValueError("CPF inválido")
        if digits == digits[0] * 11:
            raise ValueError("CPF inválido")
        # Dígito verificador
        for i in range(2):
            soma = sum(int(digits[j]) * (10 + i - j) for j in range(9 + i))
            esperado = (soma * 10 % 11) % 10
            if int(digits[9 + i]) != esperado:
                raise ValueError("CPF inválido")
        # Formata
        return f"{digits[:3]}.{digits[3:6]}.{digits[6:9]}-{digits[9:]}"

    @field_validator("tipo")
    @classmethod
    def valida_tipo(cls, v: str) -> str:
        if v not in ("acompanhante", "visita"):
            raise ValueError("tipo deve ser 'acompanhante' ou 'visita'")
        return v


class AutorizadoOut(BaseModel):
    id: str
    cd_leito: str
    nome: str
    cpf: str
    tipo: str
    cadastrado_por: Optional[str]
    observacao: Optional[str]
    ativo: bool
    valido_ate: Optional[datetime]
    criado_em: datetime

    class Config:
        from_attributes = True


class TrocaAcompanhanteCreate(AutorizadoCreate):
    """Revoga acompanhante(s) ativo(s) do leito e cadastra o novo."""
    id_anterior: Optional[str] = None  # ID específico; None = revoga todos acompanhantes do leito


# ─── Leito ────────────────────────────────────────────────────────────────────

class AutorizadoResumido(BaseModel):
    id: str
    nome: str
    cpf: str
    tipo: str
    ativo: bool
    valido_ate: Optional[datetime]
    cadastrado_por: Optional[str] = None
    observacao: Optional[str] = None

    class Config:
        from_attributes = True


class LeitoOut(BaseModel):
    cd_leito: str
    ds_leito: Optional[str]
    cd_unid_int: Optional[str]
    ds_unid_int: Optional[str]
    cd_atendimento: Optional[str]
    nm_paciente: Optional[str]
    dt_internacao: Optional[datetime]
    ocupado: bool
    sincronizado_em: datetime
    autorizados: list[AutorizadoResumido] = []

    class Config:
        from_attributes = True
