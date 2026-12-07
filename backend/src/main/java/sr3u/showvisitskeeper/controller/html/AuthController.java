package sr3u.showvisitskeeper.controller.html;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import sr3u.showvisitskeeper.dto.LoginRequest;
import sr3u.showvisitskeeper.dto.LoginResponse;
import sr3u.showvisitskeeper.dto.UserInfo;
import sr3u.showvisitskeeper.dto.write.UserWrite;
import sr3u.showvisitskeeper.entities.UserEntity;
import sr3u.showvisitskeeper.exceptions.BadRequestException;
import sr3u.showvisitskeeper.exceptions.ForbiddenException;
import sr3u.showvisitskeeper.exceptions.UnauthorizedException;
import sr3u.showvisitskeeper.service.AuthService;
import sr3u.showvisitskeeper.service.CurrentUser;
import sr3u.showvisitskeeper.service.CurrentUserContext;
import sr3u.showvisitskeeper.service.UserService;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;
    private final UserService userService;
    private final CurrentUserContext currentUserContext;

    public AuthController(AuthService authService, UserService userService, CurrentUserContext currentUserContext) {
        this.authService = authService;
        this.userService = userService;
        this.currentUserContext = currentUserContext;
    }

    // ---- аутентификация ----

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        if (request == null || !userService.authenticate(request.getUsername(), request.getPassword())) {
            throw new UnauthorizedException("invalid username or password");
        }
        UserEntity user = userService.findByUsername(request.getUsername()).orElseThrow(UnauthorizedException::new);
        String token = authService.issueToken(user);
        return LoginResponse.builder().token(token).user(UserInfo.from(user)).build();
    }

    @PostMapping("/logout")
    public void logout(@RequestHeader(name = "Authorization", required = false) String authorization) {
        String token = extractToken(authorization);
        authService.invalidate(token);
    }

    @GetMapping("/me")
    public UserInfo me() {
        CurrentUser current = currentUserContext.require();
        return UserInfo.from(userService.findById(current.id()));
    }

    @PutMapping("/me")
    public UserInfo updateMe(@RequestBody UserWrite changes) {
        CurrentUser current = currentUserContext.require();
        if (!current.canWrite()) {
            throw new ForbiddenException("WRITE or ADMIN role required");
        }
        UserEntity updated = userService.updateSelf(current.id(), changes);
        return UserInfo.from(updated);
    }

    // ---- управление пользователями (ADMIN) ----

    @GetMapping("/users")
    public List<UserInfo> listUsers() {
        requireAdmin();
        return userService.list().stream().map(UserInfo::from).toList();
    }

    @PostMapping("/users")
    @ResponseStatus(HttpStatus.CREATED)
    public UserInfo createUser(@RequestBody UserWrite write) {
        requireAdmin();
        return UserInfo.from(userService.create(write));
    }

    @PutMapping("/users")
    public UserInfo updateUser(@RequestParam(name = "id") UUID id, @RequestBody UserWrite write) {
        requireAdmin();
        return UserInfo.from(userService.update(id, write));
    }

    @DeleteMapping("/users")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(@RequestParam(name = "id") UUID id) {
        CurrentUser current = requireAdmin();
        if (current.id().equals(id)) {
            throw new BadRequestException("cannot delete yourself");
        }
        userService.delete(id);
        authService.invalidateUser(id);
    }

    private CurrentUser requireAdmin() {
        CurrentUser current = currentUserContext.require();
        if (!current.isAdmin()) {
            throw new ForbiddenException("ADMIN role required");
        }
        return current;
    }

    private static String extractToken(String authorization) {
        if (authorization != null && authorization.startsWith("Bearer ")) {
            return authorization.substring("Bearer ".length());
        }
        return null;
    }
}
