package sr3u.showvisitskeeper.entities;

import java.util.Locale;
import java.util.UUID;

public interface DbEntity {
    UUID getId();

    String getShortName();

    default String getFullName() {
        return null;
    }

    /**
     * Отображаемое имя: полное имя/название, а если оно отсутствует или пустое —
     * {@code shortName} (в верхнем регистре); если и его нет — «НЕИЗВЕСТНО».
     */
    default String getDisplayName() {
        String fullName = getFullName();
        if (fullName != null && !fullName.isBlank()) {
            return fullName;
        }
        String shortName = getShortName();
        if (shortName != null && !shortName.isBlank()) {
            return shortName.toUpperCase(Locale.ROOT);
        }
        return "НЕИЗВЕСТНО";
    }
}
