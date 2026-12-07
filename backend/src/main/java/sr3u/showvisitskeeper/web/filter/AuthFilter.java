package sr3u.showvisitskeeper.web.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.annotation.Order;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import sr3u.showvisitskeeper.service.AuthService;
import sr3u.showvisitskeeper.service.CurrentUser;
import sr3u.showvisitskeeper.service.CurrentUserContext;

import java.io.IOException;
import java.util.Optional;

/**
 * Аутентификация (Bearer-токен) и проверка ролей.
 *
 * <ul>
 *   <li>публично: {@code POST /auth/login}, {@code OPTIONS} (CORS);</li>
 *   <li>защищённые пути: {@code /item/**}, {@code /search/**}, {@code /auth/**}, {@code /admin/**};</li>
 *   <li>не-GET на {@code /item/**} требуют роль WRITE/ADMIN;</li>
 *   <li>{@code PUT /auth/me}, загрузка картинок требуют роль WRITE/ADMIN;</li>
 *   <li>{@code /auth/users/**}, {@code /admin/**} требуют роль ADMIN.</li>
 * </ul>
 */
@Component
@Order(2)
public class AuthFilter extends OncePerRequestFilter {

    private static final String BEARER_PREFIX = "Bearer ";
    public static final String CURRENT_USER_ATTRIBUTE = "currentUser";

    private final AuthService authService;
    private final CurrentUserContext currentUserContext;

    public AuthFilter(AuthService authService, CurrentUserContext currentUserContext) {
        this.authService = authService;
        this.currentUserContext = currentUserContext;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String method = request.getMethod();
        String path = request.getRequestURI();

        if ("OPTIONS".equalsIgnoreCase(method) || !isProtectedPath(path) || isPublicPath(method, path)) {
            filterChain.doFilter(request, response);
            return;
        }

        String authorization = request.getHeader("Authorization");
        Optional<CurrentUser> currentUser;
        if (authorization != null && authorization.startsWith("Basic ")) {
            currentUser = authService.authenticateBasic(authorization.substring("Basic ".length()).trim());
        } else {
            String token = extractToken(authorization);
            currentUser = authService.resolve(token);
        }
        if (currentUser.isEmpty()) {
            respond(response, HttpServletResponse.SC_UNAUTHORIZED, "unauthorized", "Authentication required");
            return;
        }

        CurrentUser user = currentUser.get();
        if (!isAuthorized(user, method, path)) {
            respond(response, HttpServletResponse.SC_FORBIDDEN, "forbidden", "Insufficient role");
            return;
        }

        request.setAttribute(CURRENT_USER_ATTRIBUTE, user);
        currentUserContext.set(user);
        try {
            filterChain.doFilter(request, response);
        } finally {
            currentUserContext.clear();
        }
    }

    static boolean isProtectedPath(String path) {
        return path.startsWith("/item/") || path.equals("/item")
                || path.startsWith("/search/") || path.equals("/search")
                || path.startsWith("/auth/") || path.equals("/auth")
                || path.startsWith("/admin/") || path.equals("/admin")
                || path.equals("/images/upload") || path.equals("/images/upload-url") || path.equals("/images/from-url");
    }

    static boolean isPublicPath(String method, String path) {
        return "POST".equalsIgnoreCase(method) && path.equals("/auth/login");
    }

    static boolean isAuthorized(CurrentUser user, String method, String path) {
        // администрирование (в т.ч. бэкапы) — только ADMIN
        if (path.equals("/admin") || path.startsWith("/admin/")) {
            return user.isAdmin();
        }
        // управление пользователями — только ADMIN
        if (path.equals("/auth/users") || path.startsWith("/auth/users/")) {
            return user.isAdmin();
        }
        if (!isSafeMethod(method)) {
            // не-GET на /item/** — WRITE или ADMIN
            if (path.equals("/item") || path.startsWith("/item/")) {
                return user.canWrite();
            }
            // изменение своего профиля — WRITE или ADMIN
            if (path.equals("/auth/me")) {
                return user.canWrite();
            }
            // загрузка картинок — WRITE или ADMIN
            if (path.equals("/images/upload") || path.equals("/images/upload-url") || path.equals("/images/from-url")) {
                return user.canWrite();
            }
        }
        // /auth/logout и прочие защищённые /auth — любой аутентифицированный пользователь
        return true;
    }

    private static boolean isSafeMethod(String method) {
        return "GET".equalsIgnoreCase(method) || "HEAD".equalsIgnoreCase(method) || "OPTIONS".equalsIgnoreCase(method);
    }

    private static String extractToken(String authorization) {
        if (authorization != null && authorization.startsWith(BEARER_PREFIX)) {
            return authorization.substring(BEARER_PREFIX.length()).trim();
        }
        return null;
    }

    private static void respond(HttpServletResponse response, int status, String error, String message) throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("{\"error\":\"" + error + "\",\"message\":\"" + message + "\"}");
    }
}
