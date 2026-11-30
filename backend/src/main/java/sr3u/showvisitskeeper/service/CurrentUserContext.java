package sr3u.showvisitskeeper.service;

import org.springframework.stereotype.Component;
import sr3u.showvisitskeeper.exceptions.UnauthorizedException;

import java.util.Optional;

/**
 * Хранит текущего аутентифицированного пользователя в рамках одного запроса.
 */
@Component
public class CurrentUserContext {

    private static final ThreadLocal<CurrentUser> CURRENT = new ThreadLocal<>();

    public void set(CurrentUser user) {
        CURRENT.set(user);
    }

    public Optional<CurrentUser> get() {
        return Optional.ofNullable(CURRENT.get());
    }

    public CurrentUser require() {
        return get().orElseThrow(UnauthorizedException::new);
    }

    public void clear() {
        CURRENT.remove();
    }
}
