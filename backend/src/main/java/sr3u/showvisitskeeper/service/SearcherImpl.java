package sr3u.showvisitskeeper.service;

import org.springframework.beans.factory.annotation.Autowired;
import sr3u.showvisitskeeper.dto.Query;
import sr3u.showvisitskeeper.dto.SearchListEntity;
import sr3u.showvisitskeeper.entities.DbEntity;
import sr3u.showvisitskeeper.util.FieldSearcher;
import sr3u.showvisitskeeper.util.sort.DbSortService;
import sr3u.showvisitskeeper.util.sort.SortBy;
import sr3u.showvisitskeeper.util.sort.SortComparator;
import sr3u.streamz.streams.Streamex;

import java.util.Collection;
import java.util.Comparator;
import java.util.List;

public abstract class SearcherImpl<REPO, ENTITY extends DbEntity> implements Searcher {
    @Autowired
    DbSortService dbSortService;

    @Override
    public Streamex<SearchListEntity> find(Query query) {
        Streamex<ENTITY> stream = Streamex.empty();
        for (FieldSearcher<REPO, ENTITY> searcher : getFieldSearchers()) {
            stream = Streamex.concat(stream, Streamex.ofCollection(searcher.search(getRepository(), query)));
        }
        SortBy sortBy = SortBy.forType(getEntityType(), query.getSortBy());
        List<ENTITY> found = stream.distinct().stream().toList();
        found = dbSortService.orderByDb(found, DbEntity::getId, getSortTable(), sortBy);
        return Streamex.ofCollection(found)
                .sorted(entityComparator(sortBy))
                .map(this::itemToEntity);
    }

    Comparator<ENTITY> entityComparator(SortBy sortBy) {
        return SortComparator.of(sortBy);
    }

    abstract REPO getRepository();

    abstract DbSortService.Table getSortTable();

    abstract Collection<FieldSearcher<REPO, ENTITY>> getFieldSearchers();

    abstract SearchListEntity itemToEntity(ENTITY entity);
}
