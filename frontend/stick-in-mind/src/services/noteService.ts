import { getCsrfToken } from "./csrfService";

// note data template
export interface Note {
    id: number;
    content: string;
    ownerId: number;
    finish: boolean;
    updateVersion: number;
    createdAt: string;
    updatedAt: string;
}

// create a new note
export async function createNote(content: string): Promise<Note> {
    const csrf = await getCsrfToken();

    const response = await fetch("/api/notes", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            [csrf.headerName]: csrf.token
        },
        body: JSON.stringify({ content })
    });

    if (!response.ok) {
        throw new Error("Failed to create note");
    }

    return response.json();
}

// fetch all notes of current user
export async function getNotes(): Promise<Note[]> {
    const response = await fetch("/api/notes");
    if (!response.ok) {
        throw new Error("Failed to retrieve notes");
    }

    return response.json();
}

// fetch a specific note by its id
export async function getNote(id: number): Promise<Note> {
    const response = await fetch(`/api/notes/${id}`);
    if (!response.ok) {
        throw new Error("Failed to retrieve note");
    }

    return response.json();
}

// update the content of a note
export async function updateNoteContent(id: number, content: string): Promise<Note> {
    const csrf = await getCsrfToken();

    const response = await fetch(`/api/notes/${id}/content`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            [csrf.headerName]: csrf.token
        },
        body: JSON.stringify({ content })
    });
    if (!response.ok) {
        throw new Error("Failed to update note content");
    }

    return response.json();
}

// update finished status of a note
export async function updateNoteStatus(
    id: number,
    finish: boolean
): Promise<Note> {
    const csrf = await getCsrfToken();

    const response = await fetch(`/api/notes/${id}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            [csrf.headerName]: csrf.token
        },
        body: JSON.stringify({ finish })
    });
    if (!response.ok) {
        throw new Error("Failed to update note status");
    }

    return response.json();
}

// delete a note
export async function deleteNote(id: number): Promise<void> {
    const csrf = await getCsrfToken();

    const response = await fetch(`/api/notes/${id}`, {
        method: "DELETE",
        headers: {
            [csrf.headerName]: csrf.token
        }
    });

    if (!response.ok) {
        throw new Error("Failed to delete note");
    }
}