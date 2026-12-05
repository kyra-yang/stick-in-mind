import { useState } from "react";
import { X, Trash2 } from "lucide-react";
import type { Note } from "../services/noteService";
import {
    updateNoteContent,
    updateNoteStatus,
    deleteNote
} from "../services/noteService";
import "./NoteModal.css";
import "./Button.css";

interface NoteModalProps {
    note: Note;
    onClose: () => void;
    onUpdate: (note: Note) => void;
    onDelete: (id: number) => void;
}

export default function NoteModal({ note, onClose, onUpdate, onDelete }: NoteModalProps) {
    const [content, setContent] = useState(note.content);
    const [finish, setFinish] = useState(note.finish);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // helper: handle save and delete note buttons
    async function handleSave() {
        if (saving) {
            return;
        }
        setSaving(true);
        setError(null);

        try {
            let updatedNote = note;

            // Update content only if it has changed.
            if (content !== updatedNote.content) {
                updatedNote = await updateNoteContent(note.id, content);
                onUpdate(updatedNote);
            }
            // Update status independently to preserve embedding version logic.
            if (finish !== updatedNote.finish) {
                updatedNote = await updateNoteStatus(note.id, finish);
                onUpdate(updatedNote);
            }

            onClose();
        } catch (error) {
            setError("Failed to save changes");
        } finally {
            setSaving(false);
        }
    }

    // helper: handle delete note button
    async function handleDelete() {
        if (saving) {
            return;
        }
        if (!window.confirm("Are you sure you want to delete this note?")) {
            return;
        }

        setSaving(true);
        setError(null);

        try {
            await deleteNote(note.id);

            // Remove the deleted note from the parent's state.
            onDelete(note.id);
            onClose();
        } catch (error) {
            setError("Failed to delete note");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div
            className="note-modal-overlay"
            onClick={() => {
                if (!saving) {
                    onClose();
                }
            }}
        >
            <div
                className="note-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="note-modal-title"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="note-modal-header">
                    <h2 id="note-modal-title">Edit Note</h2>

                    <button
                        className="note-modal-close"
                        aria-label="Close modal"
                        onClick={onClose}
                        disabled={saving}
                    >
                        <X size={24} />
                    </button>
                </div>

                <textarea
                    className="note-modal-content"
                    aria-label="Note content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    disabled={saving}
                />

                <label className="note-modal-status">
                    <input
                        type="checkbox"
                        checked={finish}
                        onChange={(e) => setFinish(e.target.checked)}
                        disabled={saving}
                    />
                    Mark as finished
                </label>

                <div className="note-modal-details">
                    <p> Created: {new Date(note.createdAt).toLocaleString()} </p>
                    <p> Updated: {new Date(note.updatedAt).toLocaleString()} </p>
                </div>

                {error && ( <p className="note-modal-error" role="alert"> {error} </p> )}

                <div className="note-modal-actions">
                    <button
                        className="note-modal-delete"
                        onClick={handleDelete}
                        disabled={saving}
                    >
                        <Trash2 size={18} /> Delete
                    </button>

                    <div className="note-modal-save-actions">
                        <button onClick={onClose} disabled={saving}> Cancel </button>

                        <button onClick={handleSave} disabled={saving}> {saving ? "Saving..." : "Save"} </button>
                    </div>
                </div>
            </div>
        </div>
    );
}