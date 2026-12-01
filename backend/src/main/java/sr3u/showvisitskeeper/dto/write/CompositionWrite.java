package sr3u.showvisitskeeper.dto.write;

import lombok.Builder;
import lombok.Getter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Set;
import java.util.UUID;
import sr3u.showvisitskeeper.util.Text;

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

    public String getName() {
        return Text.nullIfBlank(name);
    }

    public String getFullName() {
        return Text.nullIfBlank(fullName);
    }

    public String getAvatarUrl() {
        return Text.nullIfBlank(avatarUrl);
    }
}
