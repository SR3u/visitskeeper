package sr3u.showvisitskeeper.util;

import java.util.Collection;
import java.util.UUID;

/**
 * Работа со ссылками на сущности, хранящимися как UUID.
 */
public final class References {

    private References() {
    }

    /**
     * Удаляет идентификатор из коллекции, если коллекция инициализирована.
     */
    public static void remove(Collection<UUID> ids, UUID id) {
        if (ids != null) {
            ids.remove(id);
        }
    }

    /**
     * Заменяет идентификатор {@code from} на {@code to} в коллекции, если она инициализирована.
     * Если {@code to} уже присутствует, дубликат не добавляется; если {@code from} отсутствует — ничего не меняется.
     */
    public static void replace(Collection<UUID> ids, UUID from, UUID to) {
        if (ids == null || from == null) {
            return;
        }
        if (ids.remove(from) && to != null) {
            ids.add(to);
        }
    }
}
