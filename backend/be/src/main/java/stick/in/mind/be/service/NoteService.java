package stick.in.mind.be.service;

import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import lombok.AllArgsConstructor;
import stick.in.mind.be.model.entity.Note;
import stick.in.mind.be.repository.NoteRepository;

@Service
@AllArgsConstructor
public class NoteService {
    private final NoteRepository noteRepository;

    public Note createNote(Long ownerId, String content) {
        Note note = new Note();
        note.setOwnerId(ownerId);
        note.setContent(content);
        
        Instant now = Instant.now();
        note.setCreatedAt(now);
        note.setUpdatedAt(now);

        return noteRepository.save(note);
    }

    public List<Note> findByOwnerId(Long ownerId) {
        return noteRepository.findByOwnerId(ownerId);
    }
    public Optional<Note> findByIdAndOwnerId(Long id, Long ownerId) {
        return noteRepository.findByIdAndOwnerId(id, ownerId);
    }
    public List<Note> findByOwnerIdAndFinish(Long ownerId, boolean finish) {
        return noteRepository.findByOwnerIdAndFinish(ownerId, finish);
    }
    
    @Transactional
    public Note updateNoteContent(Long id, Long ownerId, String newContent) {
        Optional<Note> result = findByIdAndOwnerId(id, ownerId);
        if (result.isPresent()) {
            Note note = result.get();
            if (!Objects.equals(note.getContent(), newContent)) {
                note.setContent(newContent);
                note.setUpdateVersion(note.getUpdateVersion() + 1);
            }
            note.setUpdatedAt(Instant.now());
            return noteRepository.save(note);
        }

        throw new IllegalArgumentException("Note not found");
    }

    @Transactional
    public Note updateNoteStatus(Long id, Long ownerId, boolean newFinish) {
        Optional<Note> result = findByIdAndOwnerId(id, ownerId);
        if (result.isPresent()) {
            Note note = result.get();
            note.setFinish(newFinish);
            note.setUpdatedAt(Instant.now());
            return noteRepository.save(note);
        }

        throw new IllegalArgumentException("Note not found");
    }

    @Transactional
    public void deleteNote(Long id, Long ownerId) {
        Optional<Note> result = findByIdAndOwnerId(id, ownerId);
        if (result.isPresent()) {
            noteRepository.delete(result.get());
            return;
        }

        throw new IllegalArgumentException("Note not found");
    }
}
