import { useState } from "react";
import { Navbar } from "../components/NavBar";
import Note from "../components/Note";
import "../components/Button.css";

import { createNote, updateNoteContent } from "../services/noteService";

export default function Dashboard() {
  const [content, setContent] = useState("");
  const [noteId, setNoteId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // helper: handle save note button
  async function handleSave() {
    if (saving) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      if (noteId === null) {
        const note = await createNote(content);
        setNoteId(note.id);
      } else {
        await updateNoteContent(noteId, content);
      }
      window.alert("Note successfully saved!");
      handleNewNote();
    } catch (error) {
      setError("Failed to save note");
    } finally {
      setSaving(false);
    }
  }

  // helper: handle new note button
  function handleNewNote() {
    setNoteId(null);
    setContent("");
    setError(null);
  }

  return (
    <div style={{
      height: "100dvh",
      display: "flex",
      flexDirection: "column"
    }}>
      <Navbar />

      <main style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 0,
        gap: "2rem"
      }}>
        <Note
          content={content}
          setContent={setContent}
        />

        <div className="note-buttons">
          <button onClick={handleSave} disabled={saving}>
            <span className="button_top">
              {saving ? "Saving..." : "Save"}
            </span>
          </button>

          <button onClick={handleNewNote} disabled={saving}>
            <span className="button_top">New Note</span>
          </button>
        </div>

        {error && <p className="note-error">{error}</p>}
      </main>
    </div>
  );
}