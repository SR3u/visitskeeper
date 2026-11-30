package sr3u.showvisitskeeper.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import sr3u.showvisitskeeper.repo.repositories.UserRepository;
import sr3u.showvisitskeeper.service.UserService;

/**
 * При пустой таблице пользователей первым создаётся admin с ролью ADMIN.
 * Пароль задаётся app.admin.password (по умолчанию admin).
 */
@Slf4j
@Component
public class AdminBootstrap {

    public static final String ADMIN_USERNAME = "admin";

    private final UserRepository userRepository;
    private final UserService userService;

    @Value("${app.admin.password:admin}")
    private String adminPassword;

    public AdminBootstrap(UserRepository userRepository, UserService userService) {
        this.userRepository = userRepository;
        this.userService = userService;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void seedAdmin() {
        if (userRepository.count() > 0) {
            return;
        }
        String password = (adminPassword == null || adminPassword.isBlank()) ? "admin" : adminPassword;
        userService.createAdmin(ADMIN_USERNAME, password);
        log.info("Created initial admin user '{}'", ADMIN_USERNAME);
    }
}
