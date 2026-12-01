package sr3u.showvisitskeeper.util;

import java.util.Locale;

/**
 * Разбор JDBC URL без раскрытия учётных данных.
 */
public final class DatabaseUrls {

    private DatabaseUrls() {
    }

    /**
     * @return {@code true}, если база живёт только в памяти процесса (H2/HSQLDB/Derby in-memory)
     * и её можно безопасно пересоздавать при старте.
     */
    public static boolean isInMemory(String jdbcUrl) {
        if (jdbcUrl == null) {
            return false;
        }
        String url = jdbcUrl.trim().toLowerCase(Locale.ROOT);
        return url.startsWith("jdbc:h2:mem:")
                || url.startsWith("jdbc:hsqldb:mem:")
                || url.startsWith("jdbc:derby:memory:");
    }

    /**
     * @return человекочитаемый тип базы без хоста, логина и пароля.
     */
    public static String kind(String jdbcUrl) {
        if (jdbcUrl == null) {
            return "unknown";
        }
        String url = jdbcUrl.trim().toLowerCase(Locale.ROOT);
        if (url.startsWith("jdbc:h2:mem:")) {
            return "in-memory H2";
        }
        if (url.startsWith("jdbc:h2:")) {
            return "file H2";
        }
        if (url.startsWith("jdbc:postgresql:")) {
            return "PostgreSQL";
        }
        if (url.startsWith("jdbc:hsqldb:")) {
            return "HSQLDB";
        }
        if (url.startsWith("jdbc:derby:")) {
            return "Derby";
        }
        if (url.startsWith("jdbc:mysql:")) {
            return "MySQL";
        }
        return "JDBC database";
    }
}
