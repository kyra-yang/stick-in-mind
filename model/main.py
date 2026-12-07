from fastapi import FastAPI
from pydantic import BaseModel, Field

from model import encode_note, matches_sort

app = FastAPI(title="Stick-in-Mind Model Service")


# ---------- Request models ----------

# a note that requires embedding generation.
class NoteInput(BaseModel):
    id: int
    content: str
    update_version: int


# notes sent by be
class EncodeRequest(BaseModel):
    notes: list[NoteInput]


# an encoded note
class EncodedNote(BaseModel):
    id: int
    content: list[float] = Field(
        min_length=384,
        max_length=384
    )


# website title and candidate note embeddings: argvs packaged into a request model(send to sort func)
class MatchRequest(BaseModel):
    title: str
    notes: list[EncodedNote]


# ---------- API endpoints ----------

@app.get("/health")
def health():
    return {"status": "ok"}


# python provided function model_dump() : Convert object to dictionary


@app.post("/encode")
def encode(request: EncodeRequest):
    # encode all the notes and return the encoded notes
    notes = [note.model_dump() for note in request.notes]

    return encode_note(notes)


@app.post("/match")
def match(request: MatchRequest):
    # sort all the notes according to the relavance of current website title
    notes = [note.model_dump() for note in request.notes]

    return matches_sort(request.title, notes)