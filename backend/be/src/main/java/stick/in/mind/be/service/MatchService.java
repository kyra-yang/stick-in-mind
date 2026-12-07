package stick.in.mind.be.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import stick.in.mind.be.client.ModelClient;
import stick.in.mind.be.client.ModelClient.EncodedNote;
import stick.in.mind.be.client.ModelClient.MatchResponse;
import stick.in.mind.be.model.entity.Embedding;
import stick.in.mind.be.model.entity.Note;
import stick.in.mind.be.repository.NoteRepository;

@Service
public class MatchService {
    private final NoteRepository noteRepository;
    private final EmbeddingService embeddingService;
    private final ModelClient modelClient;

    public MatchService(
        NoteRepository noteRepository,
        EmbeddingService embeddingService,
        ModelClient modelClient) {

        this.noteRepository = noteRepository;
        this.embeddingService = embeddingService;
        this.modelClient = modelClient;
    }


    // final matching result
    public record MatchResult(
        Long noteId,
        String content,
        double score
    ) {}


    public List<MatchResult> match(Long ownerId, String title) {
        if (title == null || title.isBlank()) {
            return List.of();
        }

        // unfinished notes owned by the user
        List<Note> notes = noteRepository.findByOwnerIdAndFinish(ownerId, false);
        if (notes.isEmpty()) {
            return List.of();
        }

        // all embeddings for the unfinished notes owned by the user
        List<Embedding> embeddings = embeddingService.syncEmbeddings(notes);

        // encoded notes for the unfinished notes owned by the user
        List<EncodedNote> encodedNotes = new ArrayList<>();
        for (Embedding embedding : embeddings) {
            encodedNotes.add(new EncodedNote(
                embedding.getNoteId(),
                embedding.getContent()
            ));
        }

        // match scores
        List<MatchResponse> responses = modelClient.match(title, encodedNotes);

        // map note ids to its note
        Map<Long, Note> noteMap = new HashMap<>();
        for (Note note : notes) {
            noteMap.put(note.getId(), note);
        }

        // combine similarity scores with original note content
        List<MatchResult> results = new ArrayList<>();
        for (MatchResponse response : responses) {
            Note note = noteMap.get(response.noteId());
            if (note != null) {
                results.add(new MatchResult(
                    note.getId(),
                    note.getContent(),
                    response.score()
                ));
            }
        }

        return results;
    }
}