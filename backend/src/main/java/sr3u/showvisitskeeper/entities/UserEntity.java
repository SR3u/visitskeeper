package sr3u.showvisitskeeper.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = UserEntity.TABLE_NAME, indexes = {
        @Index(name = UserEntity.TABLE_NAME + "_IDX_USERNAME", columnList = "USERNAME", unique = true)
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserEntity implements DbEntity {

    public static final String TABLE_NAME = "app_users";

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "ID")
    private UUID id;

    @Column(name = "USERNAME", nullable = false, unique = true)
    private String username;

    @Column(name = "PASSWORD_HASH", nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "ROLE", nullable = false)
    private Role role = Role.READ;

    /**
     * Соответствующий пользователю {@link PersonEntity}, если выбран.
     */
    @Column(name = "PERSON_ID")
    private UUID personId;

    @Column(name = "CREATED_AT")
    private LocalDateTime createdAt;

    @Override
    public String getShortName() {
        return username;
    }
}
