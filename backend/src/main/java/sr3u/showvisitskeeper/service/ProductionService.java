package sr3u.showvisitskeeper.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sr3u.showvisitskeeper.dto.PagedCollection;
import sr3u.showvisitskeeper.dto.PagesInfo;
import sr3u.showvisitskeeper.dto.smart.Production;
import sr3u.showvisitskeeper.dto.smart.annotations.Mapper;
import sr3u.showvisitskeeper.dto.smart.annotations.RepositoryHolder;
import sr3u.showvisitskeeper.dto.write.ProductionWrite;
import sr3u.showvisitskeeper.entities.CompositionEntity;
import sr3u.showvisitskeeper.entities.ProductionEntity;
import sr3u.showvisitskeeper.entities.VisitEntity;
import sr3u.showvisitskeeper.exceptions.NotFoundException;
import sr3u.showvisitskeeper.repo.service.CompositionRepositoryService;
import sr3u.showvisitskeeper.repo.service.ProductionRepositoryService;
import sr3u.showvisitskeeper.repo.service.VisitRepositoryService;
import sr3u.showvisitskeeper.util.References;
import sr3u.showvisitskeeper.util.SearchText;
import sr3u.showvisitskeeper.util.sort.DbSortService;
import sr3u.showvisitskeeper.util.sort.SortBy;
import sr3u.showvisitskeeper.util.sort.SortComparator;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

import static sr3u.showvisitskeeper.service.SearchService.getPagesCount;

@Service
@RequiredArgsConstructor
public class ProductionService {
    private final ProductionRepositoryService productionRepository;
    private final CompositionRepositoryService compositionRepository;
    private final VisitService visitService;
    private final VisitRepositoryService visitRepository;
    private final Mapper mapper;
    private final DbSortService dbSortService;

    public Production productionInfo(UUID id) {
        return RepositoryHolder.INSTANCE.getMapper().toProduction(productionRepository.findById(id).orElseThrow(NotFoundException::new));
    }

    public PagedCollection<Production> find(UUID id, UUID venueId, UUID directorId, UUID conductorId, UUID composerId,
                                            UUID visitId, UUID artistId, UUID attendeeId, UUID compositionTypeId,
                                            UUID compositionId, long pageSize, long page, String s, String sortBy) {
        List<ProductionEntity> res = new ArrayList<>();
        if (id != null) {
            res.add(productionInfo(id));
        }
        if (directorId != null) {
            res.addAll(productionRepository.findByDirectorIdsIn(Collections.singleton(directorId)));
        }
        List<UUID> compositionIds = new ArrayList<>();
        if (compositionId != null) {
            compositionIds.add(compositionId);
        }
        if (composerId != null) {
            compositionIds.addAll(compositionRepository.findByComposerIds(composerId).stream().map(CompositionEntity::getId).toList());
        }
        if (compositionTypeId != null) {
            compositionIds.addAll(compositionRepository.findByTypeId(compositionTypeId).stream().map(CompositionEntity::getId).toList());
        }
        if (!compositionIds.isEmpty()) {
            res.addAll(productionRepository.findByCompositionIdIn(compositionIds).stream().toList());
        }
        List<UUID> productionIds = visitService.find(visitId, venueId, null, conductorId,
                        null, null, artistId, attendeeId, null,
                        null,
                        -1, -1, null)
                .getContent().stream()
                .map(VisitEntity::getProductionIds)
                .flatMap(Collection::stream)
                .distinct()
                .toList();
        res.addAll(productionRepository.findAllById(productionIds));
        boolean noIdFilters = id == null && venueId == null && directorId == null && conductorId == null
                && composerId == null && visitId == null && artistId == null && attendeeId == null
                && compositionTypeId == null && compositionId == null;
        if (noIdFilters) {
            res.addAll(productionRepository.findAll());
        }
        // фильтр s: подстроковый поиск без учёта регистра и взаимозаменяемых букв (например «ё»/«е»);
        // применяется к полному отображаемому имени (название произведения + режиссёры);
        // blank s не фильтрует
        String filter = SearchText.normalize(s);
        SortBy sort = SortBy.withDefault(sortBy, SortBy.FIELD_NAME);
        List<Production> found = res.stream()
                .distinct()
                .map(mapper::toProduction)
                .filter(p -> filter.isEmpty() || SearchText.normalize(p.getDisplayName()).contains(filter))
                .distinct()
                .toList();
        return paging(dbSortService.orderByDb(found, Production::getId, DbSortService.Table.PRODUCTION, sort)
                .stream()
                .sorted(SortComparator.of(sort))
                .toList(), pageSize, page);
    }

    @Transactional
    public Production create(ProductionWrite production) {
        return mapper.toProduction(productionRepository.saveAndFlush(ProductionEntity.builder()
                .compositionId(production.getCompositionId())
                .directorIds(production.getDirectorIds())
                .notes(production.getNotes())
                .avatarUrl(production.getAvatarUrl())
                .build()));
    }

    @Transactional
    public Production update(UUID id, ProductionWrite changes) {
        ProductionEntity entity = productionRepository.findById(id).orElseThrow(NotFoundException::new);
        entity.setCompositionId(changes.getCompositionId());
        entity.setDirectorIds(changes.getDirectorIds() == null ? new java.util.HashSet<>() : changes.getDirectorIds());
        entity.setNotes(changes.getNotes());
        entity.setAvatarUrl(changes.getAvatarUrl());
        return mapper.toProduction(productionRepository.saveAndFlush(entity));
    }

    /**
     * Слияние двух постановок: {@code keepId} сохраняется с переданными полями,
     * все ссылки на {@code removeId} переносятся на {@code keepId}, {@code removeId} удаляется.
     */
    @Transactional
    public Production merge(UUID keepId, UUID removeId, ProductionWrite changes) {
        PersonService.checkMergeIds(keepId, removeId);
        ProductionEntity entity = productionRepository.findById(keepId).orElseThrow(NotFoundException::new);
        if (productionRepository.findById(removeId).isEmpty()) {
            throw new NotFoundException();
        }
        entity.setCompositionId(changes.getCompositionId());
        entity.setDirectorIds(changes.getDirectorIds() == null ? new java.util.HashSet<>() : changes.getDirectorIds());
        entity.setNotes(changes.getNotes());
        entity.setAvatarUrl(changes.getAvatarUrl());
        productionRepository.saveAndFlush(entity);

        visitRepository.findByProductionIdsIn(List.of(removeId)).forEach(visit -> {
            References.replace(visit.getProductionIds(), removeId, keepId);
            visitRepository.saveAndFlush(visit);
        });
        delete(removeId);

        return mapper.toProduction(productionRepository.findById(keepId).orElseThrow(NotFoundException::new));
    }

    @Transactional
    public void delete(UUID id) {
        productionRepository.findById(id).orElseThrow(NotFoundException::new);
        visitRepository.findByProductionIdsIn(List.of(id)).forEach(visit -> {
            References.remove(visit.getProductionIds(), id);
            visitRepository.saveAndFlush(visit);
        });
        productionRepository.deleteById(id);
    }

    public static <T> PagedCollection<T> paging(Collection<T> allItems, long pageSize, long page) {
        if (page < 0 && pageSize <= 0) {
            return new PagedCollection<>(PagesInfo.builder()
                    .pages(1)
                    .items(BigDecimal.valueOf(allItems.size()))
                    .build(), allItems);
        }
        return new PagedCollection<>(PagesInfo.builder()
                .pages(getPagesCount(pageSize, BigDecimal.valueOf(allItems.size())))
                .page(page)
                .items(BigDecimal.valueOf(allItems.size()))
                .build(),
                allItems.stream()
                        .skip(page * pageSize)
                        .limit(pageSize)
                        .toList());
    }
}


