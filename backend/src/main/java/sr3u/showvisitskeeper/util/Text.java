package sr3u.showvisitskeeper.util;

/**
 * Нормализация текстовых значений, приходящих из API.
 */
public final class Text {

    private Text() {
    }

    /**
     * Возвращает {@code null} для {@code null}, пустой или состоящей из пробелов строки.
     */
    public static String nullIfBlank(String value) {
        return value == null || value.isBlank() ? null : value;
    }
}
