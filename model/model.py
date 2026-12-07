from sentence_transformers import SentenceTransformer

# import the model
model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')

# encode all un-encoded notes
def encode_note(notes):
    # no un-encoded notes
    if not notes:
        return []

    contents = [note["content"] for note in notes]
    embeddings = model.encode(contents)

    return [{
        "id": note["id"],
        "content": embedding.tolist(),
        "update_version": note["update_version"]
    } for note, embedding in zip(notes, embeddings)]


# sort all the notes according to the relavance of current website title
def matches_sort(title, notes):
    # if website title empty
    if not title.strip():
        return[]
    # if no encoded notes
    if not notes:
        return []

    # encode website title
    title_embedding = model.encode(title)

    note_embeddings = [note["content"] for note in notes]
    scores = model.similarity(title_embedding, note_embeddings)[0]

    # pair note id and relevance(similarity)
    pairs = [{
        "note_id": note["id"],
        "score": float(score)
    } for note, score in zip(notes, scores)]

    # return sorted (notes(id), score) pair
    return sorted(pairs, key=lambda x: x["score"], reverse=True)
