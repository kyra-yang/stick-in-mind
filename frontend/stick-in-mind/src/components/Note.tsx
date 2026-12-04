import { useState } from "react";
import "./Note.css";
import {
  createNote,
  updateNoteContent
} from "../services/noteService";

export default function Note() {
  const [content, setContent] = useState("");
  const [noteId, setNoteId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    if (saving) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      // new note creation
      if (noteId === null) {
        const note = await createNote(content);
        setNoteId(note.id);
      } else {
        // existing note update
        await updateNoteContent(noteId, content);
      }
    } catch (error) {
      setError("Failed to save note");
    } finally {
      setSaving(false);
    }
  }

  function handleNewNote() {
    setNoteId(null);
    setContent("");
    setError(null);
  }

  return (
    <div className="sticky-note">
      <textarea
        className="sticky-note-input"
        placeholder="Write down your thought"
        aria-label="Note content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <button onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "Save"}
      </button>

      <button onClick={handleNewNote} disabled={saving}>
        New Note
      </button>

      {error && <p className="note-error">{error}</p>}
    </div>
  );
}