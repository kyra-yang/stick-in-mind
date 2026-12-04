package stick.in.mind.be.controller;
import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import lombok.AllArgsConstructor;
import stick.in.mind.be.model.entity.Note;
import stick.in.mind.be.model.entity.User;
import stick.in.mind.be.service.NoteService;
import stick.in.mind.be.service.UserService;

@RestController
@RequestMapping("/api/notes")
@AllArgsConstructor
public class NoteController {
    private final NoteService noteService;
    private final UserService userService;
    
    // helper: get the ownerId of the currently authenticated user
    private Long getOwnerId(
        OidcUser oidcUser,
        OAuth2AuthenticationToken authentication
    ) {
        if (oidcUser == null || authentication == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        String provider = authentication.getAuthorizedClientRegistrationId();
        String providerUserId = oidcUser.getSubject();

        Optional<User> user = userService.findUserByIdentity(provider, providerUserId);
        if (user.isPresent()) {
            return user.get().getId();
        }

        throw new ResponseStatusException(
            HttpStatus.UNAUTHORIZED, "User not found"
        );
    }

    public record ContentRequest(String content) {}
    public record StatusRequest(Boolean finish) {}
    
    @PostMapping 
    public ResponseEntity<Note> createNote(
        @AuthenticationPrincipal OidcUser oidcUser,
        OAuth2AuthenticationToken authentication,
        @RequestBody ContentRequest request
    ) {
        Long ownerId = getOwnerId(oidcUser, authentication);
        if (request.content() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Content is required"
            );
        }
        return ResponseEntity.ok(noteService.createNote(ownerId, request.content()));
    }

    @GetMapping
    public ResponseEntity<List<Note>> getNotes(
        @AuthenticationPrincipal OidcUser oidcUser,
        OAuth2AuthenticationToken authentication
    ) {
        Long ownerId = getOwnerId(oidcUser, authentication);
        return ResponseEntity.ok(noteService.findByOwnerId(ownerId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Note> getNote(
        @AuthenticationPrincipal OidcUser oidcUser,
        OAuth2AuthenticationToken authentication,
        @PathVariable Long id
    ) {
        Long ownerId = getOwnerId(oidcUser, authentication);
        return ResponseEntity.of(noteService.findByIdAndOwnerId(id, ownerId));
    }

    @PatchMapping("/{id}/content")
    public ResponseEntity<Note> updateNoteContent(
        @AuthenticationPrincipal OidcUser oidcUser,
        OAuth2AuthenticationToken authentication,
        @PathVariable Long id,
        @RequestBody ContentRequest request
    ) {
        Long ownerId = getOwnerId(oidcUser, authentication);
        if (request.content() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Content is required"
            );
        }
        return ResponseEntity.ok(noteService.updateNoteContent(id, ownerId, request.content()));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Note> updateNoteStatus(
        @AuthenticationPrincipal OidcUser oidcUser,
        OAuth2AuthenticationToken authentication,
        @PathVariable Long id,
        @RequestBody StatusRequest request
    ) {
        Long ownerId = getOwnerId(oidcUser, authentication);
        if (request.finish() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Finish status is required"
            );
        }
        return ResponseEntity.ok(noteService.updateNoteStatus(id, ownerId, request.finish()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNote(
        @AuthenticationPrincipal OidcUser oidcUser,
        OAuth2AuthenticationToken authentication,
        @PathVariable Long id
    ) {
        Long ownerId = getOwnerId(oidcUser, authentication);
        noteService.deleteNote(id, ownerId);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Void> handleNoteNotFound(IllegalArgumentException e) {
        return ResponseEntity.notFound().build();
    }
}
