import type { Note } from "../services/noteService";
import { Circle, CheckCircle, ChevronRight } from "lucide-react";
import "./NoteCard.css";
interface NoteCardProps {
    note: Note;
    onClick: () => void;
}

export default function NoteCard({ note, onClick }: NoteCardProps) {
    return (
        <button className="note-card" onClick={onClick}>
            {note.finish ? (
                <CheckCircle size={22} color="#22c55e" />
            ) : (
                <Circle size={22} />
            )}

            <div className="note-card-info">
                <p className="note-card-content">
                    {note.content || "Empty note"}
                </p>

                <span className="note-card-status">
                    {note.finish ? "Finished" : "Unfinished"}
                </span>
            </div>

            <ChevronRight size={20} />
        </button>
    );
}