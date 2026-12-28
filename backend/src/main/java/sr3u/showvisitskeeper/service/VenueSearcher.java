package sr3u.showvisitskeeper.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import sr3u.showvisitskeeper.dto.EntityType;
import sr3u.showvisitskeeper.dto.Query;
import sr3u.showvisitskeeper.dto.SearchListEntity;
import sr3u.showvisitskeeper.entities.DbEntity;
import sr3u.showvisitskeeper.entities.VenueEntity;
import sr3u.showvisitskeeper.repo.service.VenueRepositoryService;
import sr3u.showvisitskeeper.util.sort.DbSortService;
import sr3u.showvisitskeeper.util.sort.SortBy;
import sr3u.showvisitskeeper.util.sort.SortComparator;
import sr3u.streamz.streams.Streamex;

import java.util.List;

@Component
public class VenueSearcher implements Searcher {
    @Autowired
    VenueRepositoryService venueRepository;
    @Autowired
    DbSortService dbSortService;

    @Override
    public EntityType getEntityType() {
        return EntityType.VENUE;
    }

    @Override
    public Streamex<SearchListEntity> find(Query query) {
        SortBy sortBy = SortBy.forType(getEntityType(), query.getSortBy());
        List<VenueEntity> found = dbSortService.orderByDb(
                venueRepository.findByShortNameContaining(query.getSearchString()),
                DbEntity::getId, DbSortService.Table.VENUE, sortBy);
        return Streamex.ofCollection(found)
                .sorted(SortComparator.of(sortBy))
                .map(this::venueToEntity);
    }

    private SearchListEntity venueToEntity(VenueEntity venueEntity) {
        return SearchListEntity.builder()
                .id(venueEntity.getId())
                .type(getEntityType().getValue())
                .fullName(venueEntity.getDisplayName())
                .description(String.valueOf("VENUE"))
                .url("/html/venue?id=" + venueEntity.getId())
                .build();
    }
}
