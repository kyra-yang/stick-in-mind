package stick.in.mind.be.controller;

import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.AllArgsConstructor;
import stick.in.mind.be.model.entity.User;
import stick.in.mind.be.service.UserService;

@RestController
@RequestMapping("/api/users")
@AllArgsConstructor
public class UserController {
    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<User> getCurrentUser(
        @AuthenticationPrincipal OidcUser oidcUser,
        OAuth2AuthenticationToken authentication
    ) {
        String provider = authentication.getAuthorizedClientRegistrationId();
        String providerUserId = oidcUser.getSubject();

        Optional<User> user = userService.findUserByIdentity(provider, providerUserId);
        if (user.isPresent()) {
            return ResponseEntity.ok(user.get());
        }
        return ResponseEntity.notFound().build();
    }
}