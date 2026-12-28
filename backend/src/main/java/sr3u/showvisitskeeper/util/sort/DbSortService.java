package sr3u.showvisitskeeper.util.sort;

import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import sr3u.showvisitskeeper.Tables;
import sr3u.showvisitskeeper.entities.CompositionEntity;
import sr3u.showvisitskeeper.entities.CompositionTypeEntity;
import sr3u.showvisitskeeper.entities.PersonEntity;
import sr3u.showvisitskeeper.entities.ProductionEntity;
import sr3u.showvisitskeeper.entities.VenueEntity;
import sr3u.showvisitskeeper.entities.VisitEntity;

import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;

/**
 * Частичная сортировка на стороне базы данных: по первому (основному) критерию
 * {@link SortBy} выполняется SQL {@code ORDER BY} с whitelisted выражениями
 * (регистронезависимо, с подстановкой {@code shortName} для пустого имени,
 * {@code NULLS LAST}). Остальные критерии и итоговая стабильность гарантируются
 * {@link SortComparator}.
 */
@Service
@RequiredArgsConstructor
public class DbSortService {

    private final EntityManager entityManager;

    public enum Table {
        PERSON(Tables.Persons._TABLE_NAME + " p", PersonEntity.class, Map.of(
                SortBy.FIELD_NAME, ci("p.FULL_NAME", "p.SHORT_NAME"),
                SortBy.FIELD_FULL_NAME, ci("p.FULL_NAME", "p.SHORT_NAME"),
                SortBy.FIELD_SHORT_NAME, ci("p.SHORT_NAME"),
                SortBy.FIELD_TYPE, "lower(cast(p.TYPE as varchar))",
                SortBy.FIELD_CREATED_AT, "p.CREATED_AT",
                SortBy.FIELD_ID, "p.ID"
        )),
        VENUE(Tables.Venue._TABLE_NAME + " p", VenueEntity.class, Map.of(
                SortBy.FIELD_NAME, ci("p.FULL_NAME", "p.SHORT_NAME"),
                SortBy.FIELD_FULL_NAME, ci("p.FULL_NAME", "p.SHORT_NAME"),
                SortBy.FIELD_SHORT_NAME, ci("p.SHORT_NAME"),
                SortBy.FIELD_CREATED_AT, "p.CREATED_AT",
                SortBy.FIELD_ID, "p.ID"
        )),
        COMPOSITION_TYPE(Tables.ComnpositionType._TABLE_NAME + " p", CompositionTypeEntity.class, Map.of(
                SortBy.FIELD_NAME, ci("p." + Tables.ComnpositionType.VALUE, "p.SHORT_NAME"),
                SortBy.FIELD_FULL_NAME, ci("p." + Tables.ComnpositionType.VALUE, "p.SHORT_NAME"),
                SortBy.FIELD_SHORT_NAME, ci("p.SHORT_NAME"),
                SortBy.FIELD_CREATED_AT, "p.CREATED_AT",
                SortBy.FIELD_ID, "p.ID"
        )),
        COMPOSITION(Tables.Composition._TABLE_NAME + " p", CompositionEntity.class, Map.of(
                SortBy.FIELD_NAME, ci("p.FULL_NAME", "p.NAME"),
                SortBy.FIELD_FULL_NAME, ci("p.FULL_NAME", "p.NAME"),
                SortBy.FIELD_SHORT_NAME, ci("p.NAME"),
                SortBy.FIELD_CREATED_AT, "p.CREATED_AT",
                SortBy.FIELD_ID, "p.ID"
        )),
        VISIT(Tables.Visit._TABLE_NAME + " p", VisitEntity.class, Map.of(
                SortBy.FIELD_DATE, "p." + Tables.Visit.DATE,
                SortBy.FIELD_TICKET_PRICE, "p." + Tables.Visit.TICKET_PRICE,
                SortBy.FIELD_NOTES, ci("p." + Tables.Visit.NOTES),
                SortBy.FIELD_ID, "p.ID"
        )),
        PRODUCTION(Tables.Production._TABLE_NAME + " p LEFT JOIN " + Tables.Composition._TABLE_NAME
                        + " c ON c.ID = p." + Tables.Production.COMPOSITION_ID,
                ProductionEntity.class, Map.of(
                SortBy.FIELD_NAME, ci("c.FULL_NAME", "c.NAME"),
                SortBy.FIELD_FULL_NAME, ci("c.FULL_NAME", "c.NAME"),
                SortBy.FIELD_NOTES, ci("p." + Tables.Production.NOTES),
                SortBy.FIELD_ID, "p.ID"
        ));

        private final String from;
        private final Class<?> entityClass;
        private final Map<String, String> expressions;

        Table(String from, Class<?> entityClass, Map<String, String> expressions) {
            this.from = from;
            this.entityClass = entityClass;
            this.expressions = expressions;
        }
    }

    /** Регистронезависимое выражение с приведением «ё»/«е» и подстановкой короткого имени. */
    private static String ci(String primary, String... fallbacks) {
        StringBuilder sb = new StringBuilder("coalesce(nullif(trim(").append(primary).append("), '')");
        for (String fallback : fallbacks) {
            sb.append(", nullif(trim(").append(fallback).append("), '')");
        }
        sb.append(')');
        return "translate(lower(" + sb + "), 'ёЁ', 'ее')";
    }

    /**
     * Переставляет {@code items} в порядке основного критерия сортировки на стороне БД.
     * Если критерий не поддерживается таблицей или элементов меньше двух, возвращает
     * исходный список без запроса к БД.
     */
    public <T> List<T> orderByDb(Collection<T> items, Function<T, UUID> idGetter,
                                 Table table, SortBy sortBy) {
        List<T> list = new ArrayList<>(items);
        if (list.size() < 2 || sortBy == null || sortBy.first() == null) {
            return list;
        }
        SortBy.Criterion primary = sortBy.first();
        String expression = table.expressions.get(primary.field());
        if (expression == null) {
            return list;
        }
        List<UUID> ids = list.stream().map(idGetter).filter(java.util.Objects::nonNull).distinct().toList();
        if (ids.size() < 2) {
            return list;
        }
        String sql = "SELECT p.* FROM " + table.from
                + " WHERE p.ID IN :ids"
                + " ORDER BY " + expression + (primary.descending() ? " DESC NULLS LAST" : " ASC NULLS LAST")
                + ", p.ID ASC";
        @SuppressWarnings({"unchecked", "rawtypes"})
        List<?> sorted = (List<?>) entityManager.createNativeQuery(sql, (Class) table.entityClass)
                .setParameter("ids", ids)
                .getResultList();
        Map<UUID, T> byId = new LinkedHashMap<>();
        for (T item : list) {
            UUID id = idGetter.apply(item);
            if (id != null) {
                byId.putIfAbsent(id, item);
            }
        }
        List<T> ordered = new ArrayList<>(list.size());
        for (Object row : sorted) {
            String rowId = SortValues.id(row);
            T original = rowId == null ? null : byId.get(UUID.fromString(rowId));
            if (original != null) {
                ordered.add(original);
            }
        }
        // Страховка на случай расхождений между запросом и списком сущностей
        for (T item : list) {
            if (!ordered.contains(item)) {
                ordered.add(item);
            }
        }
        return ordered;
    }
}
