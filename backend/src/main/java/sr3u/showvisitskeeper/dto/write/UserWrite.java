package sr3u.showvisitskeeper.dto.write;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import sr3u.showvisitskeeper.entities.Role;

import java.util.UUID;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserWrite {

    /**
     * Логин. При создании обязателен; при обновлении можно оставить пустым.
     */
    private String username;

    /**
     * Пароль. При создании обязателен; при обновлении пустое значение не меняет пароль.
     */
    private String password;

    /**
     * Роль. При саморедактировании игнорируется. По умолчанию READ.
     */
    private Role role;

    /**
     * Соответствующий пользователю PERSON; null очищает связь.
     */
    private UUID personId;

    /**
     * true, если поле personId присутствовало в запросе (в т.ч. как null).
     */
    private boolean personIdProvided;

    // ---- setters (нужны для Jackson и ручного создания) ----

    public void setUsername(String username) {
        this.username = username;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public void setPersonId(UUID personId) {
        this.personId = personId;
        this.personIdProvided = true;
    }

    @JsonIgnore
    public void setPersonIdProvided(boolean personIdProvided) {
        this.personIdProvided = personIdProvided;
    }
}
