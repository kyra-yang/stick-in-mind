import "./Note.css";

interface NoteProps {
  content: string;
  setContent: (content: string) => void;
}

export default function Note({ content, setContent }: NoteProps) {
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