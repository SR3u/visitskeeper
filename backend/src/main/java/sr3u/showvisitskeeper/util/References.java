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
}
