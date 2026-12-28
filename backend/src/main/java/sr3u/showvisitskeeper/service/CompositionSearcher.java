package sr3u.showvisitskeeper.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import sr3u.showvisitskeeper.dto.EntityType;
import sr3u.showvisitskeeper.dto.Query;
import sr3u.showvisitskeeper.dto.SearchListEntity;
import sr3u.showvisitskeeper.entities.CompositionEntity;
import sr3u.showvisitskeeper.entities.CompositionTypeEntity;
import sr3u.showvisitskeeper.entities.DbEntity;
import sr3u.showvisitskeeper.repo.service.CompositionRepositoryService;
import sr3u.showvisitskeeper.repo.service.CompositionTypeRepositoryService;
import sr3u.showvisitskeeper.util.sort.DbSortService;
import sr3u.showvisitskeeper.util.sort.SortBy;
import sr3u.showvisitskeeper.util.sort.SortComparator;
import sr3u.streamz.streams.Streamex;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Component
public class CompositionSearcher implements Searcher {
    @Autowired
    CompositionRepositoryService compositionRepository;

    @Autowired
    CompositionTypeRepositoryService compositionTypeRepository;

    @Autowired
    DbSortService dbSortService;

    @Override
    public EntityType getEntityType() {
        return EntityType.COMPOSITION;
    }

    @Override
    public Streamex<SearchListEntity> find(Query query) {
        // Ищем одновременно по короткому (name) и полному (fullName) названию.
        // Дедупликация по id: одно произведение может совпасть с обоими полями.
        Map<UUID, CompositionEntity> found = new LinkedHashMap<>();
        compositionRepository.findByNameContaining(query.getSearchString())
                .forEach(c -> found.putIfAbsent(c.getId(), c));
        compositionRepository.findByFullNameContaining(query.getSearchString())
                .forEach(c -> found.putIfAbsent(c.getId(), c));
        SortBy sortBy = SortBy.forType(getEntityType(), query.getSortBy());
        return Streamex.ofCollection(dbSortService.orderByDb(
                        found.values(), DbEntity::getId, DbSortService.Table.COMPOSITION, sortBy))
                .sorted(SortComparator.of(sortBy))
                .map(this::toEntity);
    }

    private SearchListEntity toEntity(CompositionEntity entity) {
        return SearchListEntity.builder()
                .id(entity.getId())
                .fullName(Optional.ofNullable(getType(entity)).orElse("") + " " + entity.getDisplayName())
                .type(getEntityType().getValue())
                .description("")
                .url("/html/composition?id=" + entity.getId())
                .build();
    }

    private String getType(CompositionEntity entity) {
        if (entity == null || entity.getTypeId() == null) {
            return null;
        }
        return compositionTypeRepository.findById(entity.getTypeId())
                .map(CompositionTypeEntity::getDisplayName).orElse(null);
    }
}
