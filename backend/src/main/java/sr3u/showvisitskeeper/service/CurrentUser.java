package sr3u.showvisitskeeper.service;

import sr3u.showvisitskeeper.entities.Role;

import java.util.UUID;

public record CurrentUser(UUID id, String username, Role role, UUID personId) {

    public boolean isAdmin() {
        return role == Role.ADMIN;
    }

    public boolean canWrite() {
        return role == Role.WRITE || role == Role.ADMIN;
    }
}
