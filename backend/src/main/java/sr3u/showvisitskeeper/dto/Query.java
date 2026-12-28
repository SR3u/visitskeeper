package sr3u.showvisitskeeper.dto;

import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import static sr3u.showvisitskeeper.dto.EntityType.*;

public interface Query {
    String getSearchString();

    Long getSkip();

    Long getLimit();

    /**
     * Идентификатор сущности, которая должна быть исключена из результатов поиска; null — не исключать.
     */
    UUID getExcludeId();

    /**
     * Строка сортировки {@code <поле>:<порядок>,<поле>:<порядок>}; null/пусто — сортировка по умолчанию.
     */
    String getSortBy();

    static StreamQuery.StreamQueryBuilder streamQuery() {
        return StreamQuery.builder();
    }

    static PagedQuery.PagedQueryBuilder pagedQuery() {
        return PagedQuery.builder();
    }

    default List<String> getEntityOrder() {
        return defaultEntityOrder();
    }

    /**
     * Порядок типов по умолчанию: какие сущности искать и в каком порядке выдавать.
     */
    static List<String> defaultEntityOrder() {
        return Stream.of(
                PERSON,
                VENUE,
                COMPOSITION_TYPE,
                COMPOSITION,
                VISIT,
                PRODUCTION
        ).map(EntityType::getValue).collect(Collectors.toList());
    }

    /**
     * @param itemTypesOrder заданный список типов; null/пустой -> {@link #defaultEntityOrder()}
     */
    static List<String> entityOrder(List<EntityType> itemTypesOrder) {
        if (itemTypesOrder == null || itemTypesOrder.isEmpty()) {
            return defaultEntityOrder();
        }
        return itemTypesOrder.stream()
                .filter(Objects::nonNull)
                .map(EntityType::getValue)
                .collect(Collectors.toList());
    }
}
