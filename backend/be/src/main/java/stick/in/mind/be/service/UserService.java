package stick.in.mind.be.service;

import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import lombok.AllArgsConstructor;
import stick.in.mind.be.model.entity.User;
import stick.in.mind.be.model.entity.UserIdentity;
import stick.in.mind.be.repository.UserIdentityRepository;
import stick.in.mind.be.repository.UserRepository;

@Service
@AllArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final UserIdentityRepository userIdentityRepository;

    // find user according to their login provider: google...
    public Optional<User> findUserByIdentity(String provider, String providerUserId) {
        UserIdentity.IdentityKey key = new UserIdentity.IdentityKey();

        key.setProvider(provider);
        key.setProviderUserId(providerUserId);

        Optional<UserIdentity> identity = userIdentityRepository.findById(key);
        if (identity.isEmpty()) {
            return Optional.empty();
        }

        return userRepository.findById(identity.get().getUserId());
    }

    private User createUser(String provider, String providerUserId, String username, String email) {
        User user = new User();
        user.setUsername(username);
        user.setEmail(email);

        user = userRepository.save(user);

        UserIdentity identity = new UserIdentity();
        identity.setProvider(provider);
        identity.setProviderUserId(providerUserId);
        identity.setUserId(user.getId());

        userIdentityRepository.save(identity);

        return user;
    }
    
    @Transactional
    public User findOrCreateUser(String provider, String providerUserId, String username, String email) {
        Optional<User> existingUser = findUserByIdentity(provider, providerUserId);
        if (existingUser.isPresent()) {
            return existingUser.get();
        }

        if (userRepository.findByEmail(email).isPresent()) {
            throw new IllegalStateException("Email already registered");
        }

        return createUser(provider, providerUserId, username, email);
    }
}