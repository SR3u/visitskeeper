package sr3u.showvisitskeeper.dto.write;

import lombok.Builder;
import lombok.Getter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Set;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompositionWrite {
    private String name;

    private String fullName;

    private UUID typeId;

    private Set<UUID> composerIds;

    private String avatarUrl;
}
