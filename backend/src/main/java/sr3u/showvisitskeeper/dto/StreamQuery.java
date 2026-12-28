package sr3u.showvisitskeeper.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Value;

import java.util.List;
import java.util.UUID;

@Value
@AllArgsConstructor
@Builder
public class StreamQuery implements Query {
    String searchString;

    @Builder.Default
    Long skip = 0L;
    @Builder.Default
    Long limit = 100L;

    /**
     * Какие типы сущностей искать и в каком порядке выдавать; null/пустой -> дефолт {@link Query#defaultEntityOrder()}.
     */
    List<EntityType> itemTypesOrder;

    UUID excludeId;

    String sortBy;

    @Override
    public List<String> getEntityOrder() {
        return Query.entityOrder(itemTypesOrder);
    }
}
