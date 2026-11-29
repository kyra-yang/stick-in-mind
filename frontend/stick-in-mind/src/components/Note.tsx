import { useState } from "react";
import "./Note.css";

export default function Note() {
  const [content, setContent] = useState("");

  return (
    <div className="sticky-note">
      <textarea
        className="sticky-note-input"
        placeholder="Write down your thought"
        aria-label="Note content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
    </div>
  );
}