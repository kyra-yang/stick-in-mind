-- user --
CREATE TABLE users (
    id                  SERIAL PRIMARY KEY,
    full_name           TEXT,
    email               TEXT UNIQUE NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- auth --
CREATE TABLE user_identities (
    user_id             INTEGER NOT NULL
                            REFERENCES users(id) ON DELETE CASCADE,
    provider            TEXT NOT NULL,
    provider_user_id    TEXT NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),

    PRIMARY KEY (provider, provider_user_id)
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
    note_id             INTEGER PRIMARY KEY REFERENCES notes(id) ON DELETE CASCADE,
    content             REAL[] NOT NULL,
    update_version      INTEGER NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- index --
CREATE INDEX idx_notes_owner_id ON notes(owner_id);
CREATE INDEX idx_user_identities_user_id ON user_identities(user_id);