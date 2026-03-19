from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Banco local (SQLite por padrão, sem instalação)
    DATABASE_URL: str = "sqlite+aiosqlite:///./controle_acesso.db"

    # Oracle MV
    ORACLE_DSN: str
    ORACLE_USER: str
    ORACLE_PASSWORD: str
    ORACLE_INSTANT_CLIENT: str = ""  # Caminho do Instant Client para thick mode

    # App
    SECRET_KEY: str = "dev-secret-key"
    CORS_ORIGINS: str = "http://localhost,http://127.0.0.1,http://localhost:5500,null"

    # Polling interval em segundos
    ORACLE_POLL_INTERVAL: int = 300

    @property
    def database_url(self) -> str:
        return self.DATABASE_URL

    @property
    def cors_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",")]

    class Config:
        # Procura .env na raiz do projeto (um nível acima de backend/)
        env_file = ("../.env", ".env")


settings = Settings()
