package sr3u.showvisitskeeper.util.sort;

import sr3u.showvisitskeeper.util.SearchText;

import java.util.Comparator;
import java.util.Locale;

/**
 * Компаратор, реализующий multi-сортировку {@link SortBy} в памяти.
 *
 * <p>Строковые значения сравниваются регистронезависимо (с приведением «ё»/«е»
 * так же, как в поиске), {@code null} всегда в конце; в качестве стабильного
 * завершающего критерия используется {@code id}.
 */
public final class SortComparator {

    private SortComparator() {
    }

    public static <T> Comparator<T> of(SortBy sortBy) {
        Comparator<T> comparator = (a, b) -> 0;
        if (sortBy != null) {
            for (SortBy.Criterion criterion : sortBy.getCriteria()) {
                comparator = comparator.thenComparing((a, b) -> compare(
                        SortValues.of(a, criterion.field()),
                        SortValues.of(b, criterion.field()),
                        criterion.descending()));
            }
        }
        return comparator.thenComparing(
                entity -> SortValues.id(entity),
                Comparator.nullsLast(String::compareTo));
    }

    private static int compare(Object left, Object right, boolean descending) {
        if (left == null || right == null) {
            if (left == right) {
                return 0;
            }
            return left == null ? 1 : -1; // null всегда в конце
        }
        int cmp = compareNonNull(left, right);
        return descending ? -cmp : cmp;
    }

    private static int compareNonNull(Object left, Object right) {
        if (left instanceof String ls && right instanceof String rs) {
            return SearchText.normalize(ls).compareTo(SearchText.normalize(rs));
        }
        if (left instanceof Comparable<?> lc && right instanceof Comparable<?> rc
                && left.getClass().isInstance(right)) {
            @SuppressWarnings({"unchecked", "rawtypes"})
            int cmp = ((Comparable) lc).compareTo(rc);
            return cmp;
        }
        return String.valueOf(left).toLowerCase(Locale.ROOT)
                .compareTo(String.valueOf(right).toLowerCase(Locale.ROOT));
    }
}
