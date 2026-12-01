package sr3u.showvisitskeeper.entities;

import jakarta.persistence.Index;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import lombok.ToString;
import lombok.experimental.SuperBuilder;
import sr3u.showvisitskeeper.Tables;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = Tables.ComnpositionType._TABLE_NAME, indexes = {
        @Index(name = Tables.ComnpositionType._TABLE_NAME + "_IDX_" + Tables.ComnpositionType.ID, columnList = Tables.ComnpositionType.ID, unique = true),
        @Index(name = Tables.ComnpositionType._TABLE_NAME + "_IDX_" + Tables.ComnpositionType.VALUE, columnList = Tables.ComnpositionType.VALUE)
})
@Getter
@Setter
@ToString
@RequiredArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class CompositionTypeEntity implements DbEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = Tables.ComnpositionType.ID)
    private UUID id;

    @Column(name = Tables.ComnpositionType.VALUE)
    private String value;

    @Column(name = Tables.ComnpositionType.SHORT_NAME)
    private String shortName;

    @Column(name = Tables.ComnpositionType.CREATED_AT)
    private LocalDateTime createdAt;

    @Column(name = Tables.ComnpositionType.AVATAR_URL, length = Tables.URL_LENGTH)
    private String avatarUrl;

    @Override
    public String getFullName() {
        return getValue();
    }
}
