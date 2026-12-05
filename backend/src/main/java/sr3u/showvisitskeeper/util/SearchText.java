package sr3u.showvisitskeeper.util;

import java.util.Locale;
import java.util.Map;

/**
 * Нормализация текста для поиска.
 *
 * <p>Часто взаимозаменяемые на письме буквы считаются эквивалентными и приводятся
 * к единой (канонической) форме. Ключевой пример — русские «ё» и «е»:
 * в русской орфографии «ё» допускается заменять на «е», поэтому поисковый запрос
 * «е» находит «ё» и наоборот. Регистр не учитывается. Сопоставление с образцом
 * (substring, «содержит») выполняется по нормализованной форме.
 *
 * <p>Нормализация применяется симметрично: и к искомой строке, и к содержимому,
 * с которым она сравнивается. На стороне базы данных эквивалентное приведение
 * выполняется SQL-функцией {@code translate(lower(x), 'ёЁ', 'ее')}; здесь оно
 * повторено в {@link #normalize(String)}, чтобы параметр запроса и проверки
 * в памяти давали одинаковый результат.
 */
public final class SearchText {

    /** Символ экранирования для SQL {@code LIKE ... ESCAPE '\'}. */
    public static final char LIKE_ESCAPE = '\\';

    /**
     * Группы взаимозаменяемых букв: вариант (в любом регистре) -> каноническая форма.
     *
     * <p>Каноническая форма всегда в нижнем регистре; регистр отдельно приводится
     * {@link String#toLowerCase(Locale)}. Список можно расширять новыми парами,
     * синхронно добавляя их в SQL {@code translate(lower(x), 'ёЁ', 'ее')} в репозиториях.
     */
    private static final Map<Character, Character> INTERCHANGEABLE_LETTERS = Map.of(
            'ё', 'е',
            'Ё', 'е'
    );

    private SearchText() {
    }

    /**
     * Нормализованная форма для сравнения: {@code null} -> {@code ""}, обрезка краёв,
     * нижний регистр (Locale.ROOT), взаимозаменяемые буквы (например «ё» -> «е»).
     */
    public static String normalize(String value) {
        if (value == null || value.isEmpty()) {
            return "";
        }
        String trimmed = value.trim();
        if (trimmed.isEmpty()) {
            return "";
        }
        String lowered = trimmed.toLowerCase(Locale.ROOT);
        StringBuilder sb = new StringBuilder(lowered.length());
        for (int i = 0; i < lowered.length(); i++) {
            char c = lowered.charAt(i);
            sb.append(INTERCHANGEABLE_LETTERS.getOrDefault(c, c));
        }
        return sb.toString();
    }

    /**
     * SQL {@code LIKE}-образец для подстрокового поиска: нормализованная строка,
     * обёрнутая в {@code %...%}, с экранированием спецсимволов {@code %}, {@code _},
     * самого экрана {@code \}. Используется вместе с {@code ESCAPE '\'}.
     * Пустой запрос -> {@code "%"}, совпадает с любым не-NULL значением.
     */
    public static String likePattern(String rawQuery) {
        String normalized = normalize(rawQuery);
        if (normalized.isEmpty()) {
            return "%";
        }
        StringBuilder sb = new StringBuilder(normalized.length() + 2);
        sb.append('%');
        for (int i = 0; i < normalized.length(); i++) {
            char c = normalized.charAt(i);
            if (c == LIKE_ESCAPE || c == '%' || c == '_') {
                sb.append(LIKE_ESCAPE);
            }
            sb.append(c);
        }
        sb.append('%');
        return sb.toString();
    }

    /**
     * Проверка подстрокового совпадения с нормализацией обеих сторон.
     * {@code null} в качестве текста не совпадает ни с чем, кроме пустого запроса.
     */
    public static boolean contains(String text, String rawQuery) {
        return containsNormalized(normalize(text), rawQuery);
    }

    /**
     * Проверка подстрокового совпадения, когда запрос уже нормализован {@link #normalize(String)}.
     */
    public static boolean containsNormalized(String normalizedText, String rawOrNormalizedQuery) {
        String query = normalize(rawOrNormalizedQuery);
        if (query.isEmpty()) {
            return true;
        }
        return normalizedText != null && normalizedText.contains(query);
    }
}
