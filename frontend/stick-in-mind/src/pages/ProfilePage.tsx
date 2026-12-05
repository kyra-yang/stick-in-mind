import NoteCard from "../components/NoteCard";
import type { Note } from "../services/noteService";
import { getNotes } from "../services/noteService";
import { useEffect, useState } from "react";
import { useAuth } from "../services/AuthContext";
import { Navbar } from "../components/NavBar";
import "./ProfilePage.css";
import NoteModal from "../components/NoteModal";

export default function ProfilePage() {
    const { user } = useAuth();
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<"all" | "finished" | "unfinished">("all");
    const [selectedNote, setSelectedNote] = useState<Note | null>(null);

    // Fetch all notes when the component mounts
    useEffect(() => {
        async function loadNotes() {
            try {
                const data = await getNotes();
                setNotes(data);
            } catch (error) {
                setError("Failed to load notes");
            } finally {
                setLoading(false);
            }
        }

        loadNotes();
    }, []);
    
    // fetch notes based on search&filter
    const filteredNotes = notes.filter(note => {
        const matchesSearch = note.content
            .toLowerCase()
            .includes(search.trim().toLowerCase());

        const matchesFilter =
            filter === "all" ||
            (filter === "finished" && note.finish) ||
            (filter === "unfinished" && !note.finish);

        return matchesSearch && matchesFilter;
    });

    // Calculate note counts base on the current notes
    const totalCount = notes.length;
    const finishedCount = notes.filter(note => note.finish).length;
    const unfinishedCount = totalCount - finishedCount;
    
    function handleNoteUpdate(updatedNote: Note) {
        setNotes(previousNotes =>
            previousNotes.map(note =>
            note.id === updatedNote.id ? updatedNote : note
            )
        );

        setSelectedNote(updatedNote);
        }

        function handleNoteDelete(id: number) {
        setNotes(previousNotes =>
            previousNotes.filter(note => note.id !== id)
        );
    }

    return (
        <div className="profile-container">
            <Navbar />

            <main className="profile-content">
                {/* Basic: name, email, profile picture */}
                <section className="profile-info">
                    <h2>{user?.userName}</h2>
                    <p>{user?.email}</p>
                </section>

                {/* Notes Counter: unfinished and finished numbers */}
                <section className="notes-counter">
                    <div>
                        <h2>{totalCount}</h2>
                        <p>Total Notes</p>
                    </div>

                    <div>
                        <h2>{unfinishedCount}</h2>
                        <p>Unfinished</p>
                    </div>

                    <div>
                        <h2>{finishedCount}</h2>
                        <p>Finished</p>
                    </div>
                </section>

                {/* Notes List */}
                <section className="notes-section">
                    <h2>My Notes</h2>

                    <div className="notes-toolbar">
                        <input
                            type="search"
                            placeholder="Search your notes..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <select
                            value={filter}
                            onChange={(e) =>
                                setFilter(e.target.value as "all" | "finished" | "unfinished")
                            }
                        >
                            <option value="all">All Notes</option>
                            <option value="unfinished">Unfinished</option>
                            <option value="finished">Finished</option>
                        </select>
                    </div>

                    <div className="notes-list">
                        {loading ? (<p>Loading notes...</p>) 
                            : error ? (<p>{error}</p>) 
                            : filteredNotes.length === 0 ? (<p>No notes found.</p>) 
                            : (filteredNotes.map(note => (
                                    <NoteCard key={note.id} note={note} onClick={() => setSelectedNote(note)}/>
                                ))
                            )
                        }
                    </div>
                </section>
            </main>
            
            {selectedNote !== null && (
                <NoteModal
                    key={selectedNote.id}
                    note={selectedNote}
                    onClose={() => setSelectedNote(null)}
                    onUpdate={handleNoteUpdate}
                    onDelete={handleNoteDelete}
                />
            )}
        </div>
    )
}
