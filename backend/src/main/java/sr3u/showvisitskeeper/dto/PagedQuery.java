package sr3u.showvisitskeeper.dto;


import lombok.Builder;
import lombok.Value;
import sr3u.showvisitskeeper.service.Searcher;

import java.util.List;
import java.util.UUID;

@Value
@Builder
public class PagedQuery implements Query {
    String searchString;

    long page;
    Long pageSize;

    /**
     * Какие типы сущностей искать и в каком порядке выдавать; null/пустой -> дефолт {@link Query#defaultEntityOrder()}.
     */
    List<EntityType> itemTypesOrder;

    UUID excludeId;

    String sortBy;

    public PagedQuery(String searchString, Long page, Long pageSize, List<EntityType> itemTypesOrder,
                      UUID excludeId, String sortBy) {
        this.searchString = searchString;
        if (page == null) {
            page = 0L;
        }
        this.page = page;
        if (pageSize == null) {
            pageSize = Searcher.DEFAULT_PAGE_SIZE;
        }
        this.pageSize = pageSize;
        this.itemTypesOrder = itemTypesOrder;
        this.excludeId = excludeId;
        this.sortBy = sortBy;
    }

    @Override
    public Long getSkip() {
        return page * pageSize;
    }

    @Override
    public Long getLimit() {
        return pageSize;
    }

    @Override
    public List<String> getEntityOrder() {
        return Query.entityOrder(itemTypesOrder);
    }
}
