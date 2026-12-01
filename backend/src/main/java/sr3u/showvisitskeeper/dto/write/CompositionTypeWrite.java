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
public class CompositionTypeWrite {
    private String value;

    private String shortName;

    private String avatarUrl;

    public String getValue() {
        return Text.nullIfBlank(value);
    }

    public String getShortName() {
        return Text.nullIfBlank(shortName);
    }

    public String getAvatarUrl() {
        return Text.nullIfBlank(avatarUrl);
    }
}
