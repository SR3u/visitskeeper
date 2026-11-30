package sr3u.showvisitskeeper.dto.write;

import lombok.Builder;
import lombok.Getter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VenueWrite {
    private String shortName;

    private String fullName;

    private String avatarUrl;
}
