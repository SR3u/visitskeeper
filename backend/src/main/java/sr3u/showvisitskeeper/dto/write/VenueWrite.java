package sr3u.showvisitskeeper.dto.write;

import lombok.Builder;
import lombok.Getter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Setter;
import sr3u.showvisitskeeper.util.Text;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VenueWrite {
    private String shortName;

    private String fullName;

    private String avatarUrl;

    public String getShortName() {
        return Text.nullIfBlank(shortName);
    }

    public String getFullName() {
        return Text.nullIfBlank(fullName);
    }

    public String getAvatarUrl() {
        return Text.nullIfBlank(avatarUrl);
    }
}
