package sr3u.showvisitskeeper.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sr3u.showvisitskeeper.dto.PagedCollection;
import sr3u.showvisitskeeper.dto.PagesInfo;
import sr3u.showvisitskeeper.dto.smart.Composition;
import sr3u.showvisitskeeper.dto.smart.annotations.Mapper;
import sr3u.showvisitskeeper.dto.smart.annotations.RepositoryHolder;
import sr3u.showvisitskeeper.dto.write.CompositionWrite;
import sr3u.showvisitskeeper.entities.CompositionEntity;
import sr3u.showvisitskeeper.entities.ProductionEntity;
import sr3u.showvisitskeeper.entities.VisitEntity;
import sr3u.showvisitskeeper.exceptions.NotFoundException;
import sr3u.showvisitskeeper.repo.service.CompositionRepositoryService;
import sr3u.showvisitskeeper.repo.service.ProductionRepositoryService;
import sr3u.showvisitskeeper.util.sort.DbSortService;
import sr3u.showvisitskeeper.util.sort.SortBy;
import sr3u.showvisitskeeper.util.sort.SortComparator;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

import static sr3u.showvisitskeeper.service.SearchService.getPagesCount;

@Service
@RequiredArgsConstructor
public class CompositionService {
    private final CompositionRepositoryService compositionRepository;
    private final ProductionRepositoryService productionRepositoryService;
    private final VisitService visitService;
    private final Mapper mapper;
    private final DbSortService dbSortService;

    public Composition compositionInfo(UUID id) {
        return RepositoryHolder.INSTANCE.getMapper().toComposition(compositionRepository.findById(id).orElseThrow(NotFoundException::new));
    }

    public PagedCollection<Composition> find(UUID id, UUID venueId, UUID directorId, UUID conductorId, UUID composerId,
                                             UUID compositionId, UUID artistId, UUID attendeeId, UUID compositionTypeId,
                                             UUID productionId,
                                             long pageSize, long page, String sortBy) {
        List<Composition> res = new ArrayList<>();
        if (id != null) {
            res.add(compositionInfo(id));
        }
        if (composerId != null) {
            res.addAll(compositionRepository.findByComposerIds(composerId).stream().map(mapper::toComposition).toList());
        }
        if (compositionTypeId != null) {
            res.addAll(compositionRepository.findByTypeId(compositionTypeId).stream().map(mapper::toComposition).toList());
        }
        List<UUID> compositionIds = new ArrayList<>();
        if (compositionId != null) {
            compositionIds.add(compositionId);
        }
        if (productionId != null) {
            productionRepositoryService.findById(productionId)
                    .map(ProductionEntity::getCompositionId)
                    .ifPresent(compositionIds::add);
        }
        List<UUID> productionIds = visitService.find(null, venueId, directorId, conductorId,
                        null, null, artistId, attendeeId, null,
                        null,
                        -1, -1, null)
                .getContent().stream()
                .map(VisitEntity::getProductionIds)
                .flatMap(Collection::stream)
                .distinct()
                .toList();
        compositionIds.addAll(productionRepositoryService.findAllById(productionIds).stream()
                .map(ProductionEntity::getCompositionId)
                .distinct()
                .toList());
        if (!compositionIds.isEmpty()) {
            res.addAll(compositionRepository.findAllById(compositionIds).stream().map(mapper::toComposition).toList());
        }
        boolean noIdFilters = id == null && venueId == null && directorId == null && conductorId == null
                && composerId == null && compositionId == null && artistId == null && attendeeId == null
                && compositionTypeId == null && productionId == null;
        if (noIdFilters) {
            res.addAll(compositionRepository.findAll().stream().map(mapper::toComposition).toList());
        }
        SortBy sort = SortBy.withDefault(sortBy, SortBy.FIELD_NAME);
        return paging(dbSortService.orderByDb(res, Composition::getId, DbSortService.Table.COMPOSITION, sort)
                .stream()
                .sorted(SortComparator.of(sort))
                .toList(), pageSize, page);
    }

    @Transactional
    public Composition create(CompositionWrite composition) {
        return mapper.toComposition(compositionRepository.saveAndFlush(CompositionEntity.builder()
                .name(composition.getName())
                .fullName(composition.getFullName())
                .typeId(composition.getTypeId())
                .composerIds(composition.getComposerIds())
                .avatarUrl(composition.getAvatarUrl())
                .createdAt(LocalDateTime.now())
                .build()));
    }

    @Transactional
    public Composition update(UUID id, CompositionWrite changes) {
        CompositionEntity entity = compositionRepository.findById(id).orElseThrow(NotFoundException::new);
        entity.setName(changes.getName());
        entity.setFullName(changes.getFullName());
        entity.setTypeId(changes.getTypeId());
        entity.setComposerIds(changes.getComposerIds() == null ? new java.util.HashSet<>() : changes.getComposerIds());
        entity.setAvatarUrl(changes.getAvatarUrl());
        return mapper.toComposition(compositionRepository.saveAndFlush(entity));
    }

    /**
     * Слияние двух произведений: {@code keepId} сохраняется с переданными полями,
     * все ссылки на {@code removeId} переносятся на {@code keepId}, {@code removeId} удаляется.
     */
    @Transactional
    public Composition merge(UUID keepId, UUID removeId, CompositionWrite changes) {
        PersonService.checkMergeIds(keepId, removeId);
        CompositionEntity entity = compositionRepository.findById(keepId).orElseThrow(NotFoundException::new);
        if (compositionRepository.findById(removeId).isEmpty()) {
            throw new NotFoundException();
        }
        entity.setName(changes.getName());
        entity.setFullName(changes.getFullName());
        entity.setTypeId(changes.getTypeId());
        entity.setComposerIds(changes.getComposerIds() == null ? new java.util.HashSet<>() : changes.getComposerIds());
        entity.setAvatarUrl(changes.getAvatarUrl());
        compositionRepository.saveAndFlush(entity);

        productionRepositoryService.findByCompositionIdIn(List.of(removeId)).forEach(production -> {
            production.setCompositionId(keepId);
            productionRepositoryService.saveAndFlush(production);
        });
        delete(removeId);

        return mapper.toComposition(compositionRepository.findById(keepId).orElseThrow(NotFoundException::new));
    }

    @Transactional
    public void delete(UUID id) {
        compositionRepository.findById(id).orElseThrow(NotFoundException::new);
        productionRepositoryService.findByCompositionIdIn(List.of(id)).forEach(production -> {
            production.setCompositionId(null);
            productionRepositoryService.saveAndFlush(production);
        });
        compositionRepository.deleteById(id);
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
