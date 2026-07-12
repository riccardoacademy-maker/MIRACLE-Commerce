from pydantic_settings import BaseSettings
class Settings(BaseSettings):
    database_url: str = 'sqlite:///./data/miracle.db'
    secret_key: str = 'change-me-in-production'
    cors_origins: str = 'http://localhost:3000'
settings = Settings()
