from fastembed import TextEmbedding
import numpy as np
import os

# Load the ONNX version of the original model.
model = TextEmbedding(
    model_name="sentence-transformers/all-MiniLM-L6-v2",
    cache_dir=os.getenv("HF_HOME"),
    threads=1
)


# Encode all unencoded notes.
def encode_note(notes):
    if not notes:
        return []

    contents = [note["content"] for note in notes]
    embeddings = list(model.embed(contents, batch_size=8))

    return [{
        "id": note["id"],
        "content": embedding.tolist(),
        "update_version": note["update_version"]
    } for note, embedding in zip(notes, embeddings)]


# Sort notes according to relevance.
def matches_sort(title, notes):
    if not title.strip() or not notes:
        return []

    title_embedding = next(model.embed([title]))

    note_embeddings = np.asarray(
        [note["content"] for note in notes],
        dtype=np.float32
    )

    # Calculate cosine similarity.
    scores = (note_embeddings @ title_embedding) / np.maximum(
        np.linalg.norm(note_embeddings, axis=1)
        * np.linalg.norm(title_embedding),
        1e-12
    )

    pairs = [{
        "note_id": note["id"],
        "score": float(score)
    } for note, score in zip(notes, scores)]

    return sorted(
        pairs,
        key=lambda x: x["score"],
        reverse=True
    )