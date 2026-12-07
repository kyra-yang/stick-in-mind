package stick.in.mind.be.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import stick.in.mind.be.service.MatchService;
import stick.in.mind.be.service.MatchService.MatchResult;
import stick.in.mind.be.service.UserService;

@RestController
@RequestMapping("/api/match")
public class MatchController {
    private final MatchService matchService;
    private final UserService userService;

    public MatchController(
        MatchService matchService,
        UserService userService) {

        this.matchService = matchService;
        this.userService = userService;
    }


    // request body containing the current webpage title
    public record MatchRequest(String title) {}

    // match note with similarity score
    @PostMapping
    public List<MatchResult> match(
        @RequestBody MatchRequest request,
        @AuthenticationPrincipal OidcUser oidcUser,
        OAuth2AuthenticationToken authentication) {

        Long ownerId = getOwnerId(oidcUser, authentication);
        return matchService.match(ownerId, request.title());
    }


    // helper: get the current user's ownerId
    private Long getOwnerId(
        OidcUser oidcUser,
        OAuth2AuthenticationToken authentication) {

        if (oidcUser == null || authentication == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        String provider = authentication.getAuthorizedClientRegistrationId();
        String providerUserId = oidcUser.getSubject();

        return userService
            .findUserByIdentity(provider, providerUserId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"))
            .getId();
    }
}