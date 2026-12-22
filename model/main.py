import os
import secrets

from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import APIKeyHeader
from pydantic import BaseModel, Field

from model import encode_note, matches_sort

app = FastAPI(title="Stick-in-Mind Model Service")


# ---------- API authentication ----------

MODEL_API_KEY = os.environ["MODEL_API_KEY"]

if not MODEL_API_KEY.strip():
    raise RuntimeError("MODEL_API_KEY must not be empty")

api_key_header = APIKeyHeader(
    name="X-API-Key",
    auto_error=False
)


# Verify the API key provided by the backend.
def verify_api_key(api_key: str | None = Depends(api_key_header)):
    if api_key is None or not secrets.compare_digest(
        api_key.encode(),
        MODEL_API_KEY.encode()
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid API key",
            headers={"WWW-Authenticate": "APIKey"}
        )


# ---------- Request models ----------

# A note that requires embedding generation.
class NoteInput(BaseModel):
    id: int
    content: str
    update_version: int


# Notes sent by the backend.
class EncodeRequest(BaseModel):
    notes: list[NoteInput]


# An encoded note.
class EncodedNote(BaseModel):
    id: int
    content: list[float] = Field(
        min_length=384,
        max_length=384
    )


# Website title and note embeddings.
class MatchRequest(BaseModel):
    title: str
    notes: list[EncodedNote]


# ---------- API endpoints ----------

@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/encode", dependencies=[Depends(verify_api_key)])
def encode(request: EncodeRequest):
    notes = [note.model_dump() for note in request.notes]

    return encode_note(notes)


@app.post("/match", dependencies=[Depends(verify_api_key)])
def match(request: MatchRequest):
    notes = [note.model_dump() for note in request.notes]

    return matches_sort(request.title, notes)