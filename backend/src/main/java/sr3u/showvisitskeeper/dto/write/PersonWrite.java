package sr3u.showvisitskeeper.dto.write;

import lombok.Builder;
import lombok.Getter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Setter;
import sr3u.showvisitskeeper.entities.PersonEntity;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PersonWrite {
    private PersonEntity.Type type;

    private String shortName;

    private String fullName;

    private String avatarUrl;
}
