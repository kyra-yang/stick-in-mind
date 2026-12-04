package stick.in.mind.be.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import stick.in.mind.be.model.entity.Note;

public interface NoteRepository extends JpaRepository<Note, Long> {
    // fetch all notes belonging to a specific user
    List<Note> findByOwnerId(Long ownerId);

    // fetch a specific note
    Optional<Note> findByIdAndOwnerId(Long id, Long ownerId);

    // fetch notes belonging to a user based on completion status
    List<Note> findByOwnerIdAndFinish(Long ownerId, boolean finish);
}