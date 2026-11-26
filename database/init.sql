-- user --
CREATE TABLE users (
    id                  SERIAL PRIMARY KEY,
    full_name           TEXT,
    email               TEXT UNIQUE NOT NULL,
    password_hash       TEXT NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- note --
CREATE TABLE notes (
    id                  SERIAL PRIMARY KEY,
    content             TEXT NOT NULL,
    owner_id            INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    finish              BOOLEAN NOT NULL DEFAULT FALSE,
    update_version      INTEGER NOT NULL DEFAULT 1,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- note embedding --
CREATE TABLE embeddings (
    id                  SERIAL PRIMARY KEY,
    content             REAL[] NOT NULL,
    note_id             INTEGER NOT NULL REFERENCES notes(id) ON DELETE CASCADE UNIQUE,
    update_version      INTEGER NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- index --
CREATE INDEX idx_notes_owner_id ON notes(owner_id);