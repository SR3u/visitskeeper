package sr3u.showvisitskeeper.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import sr3u.showvisitskeeper.dto.EntityType;
import sr3u.showvisitskeeper.dto.SearchListEntity;
import sr3u.showvisitskeeper.entities.CompositionTypeEntity;
import sr3u.showvisitskeeper.repo.repositories.CompositionTypeRepository;
import sr3u.showvisitskeeper.repo.service.CompositionTypeRepositoryService;
import sr3u.showvisitskeeper.util.FieldSearcher;
import sr3u.showvisitskeeper.util.sort.DbSortService;

import java.util.Arrays;
import java.util.Collection;
import java.util.List;

@Component
public class CompositionTypeSearcher extends SearcherImpl<CompositionTypeRepository, CompositionTypeEntity> implements Searcher {
    @Autowired
    CompositionTypeRepository personRepository;

    private static final List<FieldSearcher<CompositionTypeRepository, CompositionTypeEntity>> FIELD_SEARCHERS = Arrays.asList(
            (r,q) -> r.findByValueContainingIgnoreCase(q.getSearchString()),
            (r,q) -> r.findByShortNameContainingIgnoreCase(q.getSearchString())
    );

    @Override
    public EntityType getEntityType() {
        return EntityType.COMPOSITION_TYPE;
    }


    @Override
    CompositionTypeRepository getRepository() {
        return personRepository;
    }

    DbSortService.Table getSortTable() {
        return DbSortService.Table.COMPOSITION_TYPE;
    }

    Collection<FieldSearcher<CompositionTypeRepository, CompositionTypeEntity>> getFieldSearchers() {
        return FIELD_SEARCHERS;
    }

    SearchListEntity itemToEntity(CompositionTypeEntity personEntity) {
        return SearchListEntity.builder()
                .id(personEntity.getId())
                .type(getEntityType().getValue())
                .fullName(personEntity.getDisplayName())
                .description(String.valueOf(personEntity.getDisplayName()))
                .url("/html/composition_type?id=" + personEntity.getId())
                .build();
    }
}

