package stick.in.mind.be.client;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.fasterxml.jackson.annotation.JsonProperty;

@Component
public class ModelClient {
    private final RestClient restClient;

    public ModelClient(
        @Value("${model.service.url}") String modelServiceUrl,
        @Value("${model.service.api-key}") String modelApiKey
    ) {
        this.restClient = RestClient.builder()
            .baseUrl(modelServiceUrl)
            .defaultHeader("X-API-Key", modelApiKey)
            .build();
    }


    // a note sent to python model for encoding
    public record NoteInput(
        Long id,
        String content,
        @JsonProperty("update_version") Integer updateVersion
    ) {}

    // batch of notes sent to the Python model for encoding
    public record EncodeRequest(
        List<NoteInput> notes
    ) {}

    
    // encoded note output returned by the Python model
    public record EncodeResponse(
        Long id,
        float[] content,
        @JsonProperty("update_version") Integer updateVersion
    ) {}

    // existing encoded note used for similarity calculation
    public record EncodedNote(
        Long id,
        float[] content
    ) {}


    // website title and candidate note embeddings: argvs packaged into a request model(send to sort func)
    public record MatchRequest(
        String title,
        List<EncodedNote> notes
    ) {}
    // returned value from the Python model after sorting the candidate notes based on their relevance to the website title
    public record MatchResponse(
        @JsonProperty("note_id") Long noteId,
        double score
    ) {}

    // encode all un-encoded notes, connect to py m model
    public List<EncodeResponse> encode(List<NoteInput> notes) {
        if (notes.isEmpty()) {
            return List.of();
        }

        return restClient.post()
            .uri("/encode")
            .contentType(MediaType.APPLICATION_JSON)
            .body(new EncodeRequest(notes))
            .retrieve()
            .body(new ParameterizedTypeReference<
                List<EncodeResponse>>() {});
    }

    // sort all the notes according to the relavance of current website title: connect to py model
    public List<MatchResponse> match(String title, List<EncodedNote> notes) {
        if (title.isBlank() || notes.isEmpty()) {
            return List.of();
        }

        return restClient.post()
            .uri("/match")
            .contentType(MediaType.APPLICATION_JSON)
            .body(new MatchRequest(title, notes))
            .retrieve()
            .body(new ParameterizedTypeReference<
                List<MatchResponse>>() {});
    }
}