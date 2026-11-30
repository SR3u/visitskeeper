package sr3u.showvisitskeeper.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sr3u.showvisitskeeper.dto.write.UserWrite;
import sr3u.showvisitskeeper.entities.Role;
import sr3u.showvisitskeeper.entities.UserEntity;
import sr3u.showvisitskeeper.exceptions.BadRequestException;
import sr3u.showvisitskeeper.exceptions.NotFoundException;
import sr3u.showvisitskeeper.repo.repositories.PersonRepository;
import sr3u.showvisitskeeper.repo.repositories.UserRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PersonRepository personRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PersonRepository personRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.personRepository = personRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Optional<UserEntity> findByUsername(String username) {
        if (username == null) {
            return Optional.empty();
        }
        return userRepository.findByUsername(username);
    }

    public UserEntity findById(UUID id) {
        return userRepository.findById(id).orElseThrow(NotFoundException::new);
    }

    public List<UserEntity> list() {
        return userRepository.findAll();
    }

    public boolean authenticate(String username, String password) {
        if (username == null || password == null) {
            return false;
        }
        return userRepository.findByUsername(username)
                .map(user -> passwordEncoder.matches(password, user.getPasswordHash()))
                .orElse(false);
    }

    @Transactional
    public UserEntity create(UserWrite write) {
        String username = requireUsername(write.getUsername());
        String password = write.getPassword();
        if (password == null || password.isBlank()) {
            throw new BadRequestException("password must not be empty");
        }
        if (userRepository.existsByUsername(username)) {
            throw new BadRequestException("username already taken: " + username);
        }
        UserEntity user = new UserEntity();
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(write.getRole() == null ? Role.READ : write.getRole());
        user.setPersonId(resolvePersonId(write.getPersonId()));
        user.setCreatedAt(LocalDateTime.now());
        return userRepository.saveAndFlush(user);
    }

    /**
     * Создание первого администратора при пустой таблице пользователей.
     */
    @Transactional
    public UserEntity createAdmin(String username, String password) {
        UserEntity user = new UserEntity();
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(Role.ADMIN);
        user.setCreatedAt(LocalDateTime.now());
        return userRepository.saveAndFlush(user);
    }

    /**
     * Админ-редактирование пользователя. Пароль меняется только если передан непустым.
     */
    @Transactional
    public UserEntity update(UUID id, UserWrite write) {
        UserEntity user = findById(id);
        applyCommonEdits(user, write);
        if (write.getRole() != null) {
            user.setRole(write.getRole());
        }
        return userRepository.saveAndFlush(user);
    }

    /**
     * Редактирование себя: логин, пароль, выбор PERSON. Роль не изменяется.
     */
    @Transactional
    public UserEntity updateSelf(UUID id, UserWrite write) {
        UserEntity user = findById(id);
        applyCommonEdits(user, write);
        // роль самостоятельно не изменяется
        return userRepository.saveAndFlush(user);
    }

    @Transactional
    public void delete(UUID id) {
        UserEntity user = findById(id);
        userRepository.delete(user);
    }

    private void applyCommonEdits(UserEntity user, UserWrite write) {
        if (write.getUsername() != null && !write.getUsername().isBlank()) {
            String username = requireUsername(write.getUsername());
            if (!username.equals(user.getUsername()) && userRepository.existsByUsername(username)) {
                throw new BadRequestException("username already taken: " + username);
            }
            user.setUsername(username);
        }
        if (write.getPassword() != null && !write.getPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(write.getPassword()));
        }
        if (write.isPersonIdProvided()) {
            user.setPersonId(resolvePersonId(write.getPersonId()));
        }
    }

    private String requireUsername(String username) {
        if (username == null || username.isBlank()) {
            throw new BadRequestException("username must not be empty");
        }
        return username.trim();
    }

    /**
     * personId, если указан, должен ссылаться на существующего PERSON.
     */
    private UUID resolvePersonId(UUID personId) {
        if (personId == null) {
            return null;
        }
        if (!personRepository.existsById(personId)) {
            throw new BadRequestException("person not found: " + personId);
        }
        return personId;
    }
}
