package sr3u.showvisitskeeper.dto;

import lombok.Builder;
import sr3u.showvisitskeeper.entities.Role;
import sr3u.showvisitskeeper.entities.UserEntity;

import java.time.LocalDateTime;
import java.util.UUID;

@Builder
public record UserInfo(
        UUID id,
        String username,
        Role role,
        UUID personId,
        LocalDateTime createdAt,
        String _type
) {
    public static UserInfo from(UserEntity user) {
        return UserInfo.builder()
                .id(user.getId())
                .username(user.getUsername())
                .role(user.getRole())
                .personId(user.getPersonId())
                .createdAt(user.getCreatedAt())
                ._type("user")
                .build();
    }
}
