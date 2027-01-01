"""Private GAX Python API. Public traffic should enter through the Cloudflare Worker."""

import secrets

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

from python.brain import ModelUnavailableError, generate_answer
from python.config import settings

app = FastAPI(title="GAX AI Engine", version="0.1.0")


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    knowledge_context: str = Field(default="", max_length=12000)


class ChatResponse(BaseModel):
    answer: str


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "gax-ai-engine"}


@app.post("/v1/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    x_gax_internal_token: str = Header(default="", alias="X-GAX-Internal-Token"),
) -> ChatResponse:
    expected = settings.gax_internal_api_token
    if not expected or not secrets.compare_digest(x_gax_internal_token, expected):
        raise HTTPException(status_code=401, detail="Unauthorized")
    try:
        answer = await generate_answer(request.message, request.knowledge_context)
    except ModelUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return ChatResponse(answer=answer)
