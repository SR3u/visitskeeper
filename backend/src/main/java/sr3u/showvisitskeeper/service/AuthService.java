package sr3u.showvisitskeeper.service;

import org.springframework.stereotype.Service;
import sr3u.showvisitskeeper.entities.UserEntity;
import sr3u.showvisitskeeper.repo.repositories.UserRepository;

import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

/**
 * Аутентификация: выдача и проверка Bearer-токенов (в памяти процесса).
 */
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final ConcurrentMap<String, UUID> tokenToUserId = new ConcurrentHashMap<>();

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public String issueToken(UserEntity user) {
        String token = UUID.randomUUID() + "-" + UUID.randomUUID();
        tokenToUserId.put(token, user.getId());
        return token;
    }

    /**
     * HTTP Basic: base64(username:password).
     */
    public Optional<CurrentUser> authenticateBasic(String base64Credentials) {
        if (base64Credentials == null || base64Credentials.isBlank()) {
            return Optional.empty();
        }
        try {
            String decoded = new String(java.util.Base64.getDecoder().decode(base64Credentials), java.nio.charset.StandardCharsets.UTF_8);
            int idx = decoded.indexOf(':');
            if (idx < 0) {
                return Optional.empty();
            }
            String username = decoded.substring(0, idx);
            String password = decoded.substring(idx + 1);
            return userRepository.findByUsername(username)
                    .filter(user -> org.springframework.security.crypto.bcrypt.BCrypt.checkpw(password, user.getPasswordHash()))
                    .map(AuthService::toCurrentUser);
        } catch (IllegalArgumentException e) {
            return Optional.empty();
        }
    }

    public Optional<CurrentUser> resolve(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        UUID userId = tokenToUserId.get(token);
        if (userId == null) {
            return Optional.empty();
        }
        return userRepository.findById(userId).map(AuthService::toCurrentUser);
    }

    public void invalidate(String token) {
        if (token != null) {
            tokenToUserId.remove(token);
        }
    }

    public void invalidateUser(UUID userId) {
        if (userId != null) {
            tokenToUserId.values().removeIf(userId::equals);
        }
    }

    public static CurrentUser toCurrentUser(UserEntity user) {
        return new CurrentUser(user.getId(), user.getUsername(), user.getRole(), user.getPersonId());
    }
}
