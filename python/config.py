from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    ollama_base_url: str = "http://127.0.0.1:11434"
    ollama_model: str = "qwen2.5:3b"
    gax_internal_api_token: str = ""

    model_config = SettingsConfigDict(env_file="python/.env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()
