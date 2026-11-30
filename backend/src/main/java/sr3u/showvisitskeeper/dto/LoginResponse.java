package sr3u.showvisitskeeper.dto;

import lombok.Builder;

@Builder
public record LoginResponse(String token, UserInfo user) {
}
