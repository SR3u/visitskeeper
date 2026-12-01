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
public class ProductionWrite {
    private UUID compositionId;

    private Set<UUID> directorIds;

    private String notes;

    private String avatarUrl;

    public String getNotes() {
        return Text.nullIfBlank(notes);
    }

    public String getAvatarUrl() {
        return Text.nullIfBlank(avatarUrl);
    }
}
