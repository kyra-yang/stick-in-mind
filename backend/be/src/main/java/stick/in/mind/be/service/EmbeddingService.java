package stick.in.mind.be.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import stick.in.mind.be.client.ModelClient;
import stick.in.mind.be.client.ModelClient.EncodeResponse;
import stick.in.mind.be.client.ModelClient.NoteInput;
import stick.in.mind.be.model.entity.Embedding;
import stick.in.mind.be.model.entity.Note;
import stick.in.mind.be.repository.EmbeddingRepository;

@Service
public class EmbeddingService {
    private final EmbeddingRepository embeddingRepository;
    private final ModelClient modelClient;

    public EmbeddingService(
        EmbeddingRepository embeddingRepository,
        ModelClient modelClient) {
        this.embeddingRepository = embeddingRepository;
        this.modelClient = modelClient;
    }


    public List<Embedding> syncEmbeddings(List<Note> notes) {
        if (notes.isEmpty()) {
            return List.of();
        }

        // fetch all note ids
        List<Long> noteIds = notes.stream()
            .map(Note::getId)
            .toList();

        // fetch all existing embeddings for the given note ids
        List<Embedding> existingEmbeddings = embeddingRepository.findAllById(noteIds);

        // map note IDs to embeddings
        Map<Long, Embedding> embeddingMap = new HashMap<>();
        for (Embedding embedding : existingEmbeddings) {
            embeddingMap.put(embedding.getNoteId(), embedding);
        }

        // notes need to be re-encoded
        List<NoteInput> notesToEncode = new ArrayList<>();
        for (Note note : notes) {
            Embedding embedding = embeddingMap.get(note.getId());
            if (embedding == null ||
                !note.getUpdateVersion().equals(embedding.getUpdateVersion())) {
                notesToEncode.add(
                    new NoteInput(note.getId(), note.getContent(), note.getUpdateVersion())
                );
            }
        }

        // send the notes which need to be re-encoded to the Python model
        if (!notesToEncode.isEmpty()) {
            List<EncodeResponse> responses = modelClient.encode(notesToEncode);

            List<Embedding> updatedEmbeddings = new ArrayList<>();
            for (EncodeResponse response : responses) {
                Embedding embedding = embeddingMap.get(response.id());

                // Create a new entity if no embedding exists.
                if (embedding == null) {
                    embedding = new Embedding();
                    embedding.setNoteId(response.id());
                    embedding.setCreatedAt(Instant.now());
                }

                embedding.setContent(response.content());
                embedding.setUpdateVersion(response.updateVersion());

                updatedEmbeddings.add(embedding);
                embeddingMap.put(embedding.getNoteId(), embedding);
            }

            // save newly generated and updated embeddings
            embeddingRepository.saveAll(updatedEmbeddings);
        }

        // return both reused and newly generated embeddings.
        return new ArrayList<>(embeddingMap.values());
    }
}