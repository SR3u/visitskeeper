package sr3u.showvisitskeeper.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sr3u.showvisitskeeper.dto.PagedCollection;
import sr3u.showvisitskeeper.dto.PagesInfo;
import sr3u.showvisitskeeper.dto.smart.Visit;
import sr3u.showvisitskeeper.dto.smart.annotations.Mapper;
import sr3u.showvisitskeeper.dto.smart.annotations.RepositoryHolder;
import sr3u.showvisitskeeper.dto.write.VisitWrite;
import sr3u.showvisitskeeper.entities.CompositionEntity;
import sr3u.showvisitskeeper.entities.VisitEntity;
import sr3u.showvisitskeeper.exceptions.NotFoundException;
import sr3u.showvisitskeeper.repo.service.CompositionRepositoryService;
import sr3u.showvisitskeeper.repo.service.VisitRepositoryService;
import sr3u.showvisitskeeper.util.sort.DbSortService;
import sr3u.showvisitskeeper.util.sort.SortBy;
import sr3u.showvisitskeeper.util.sort.SortComparator;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static sr3u.showvisitskeeper.service.CompositionService.paging;

@Service
@RequiredArgsConstructor
public class VisitService {
    private final VisitRepositoryService visitRepository;
    private final CompositionRepositoryService compositionRepository;
    private final Mapper mapper;
    private final DbSortService dbSortService;

    public Visit visitInfo(UUID id) {
        return RepositoryHolder.INSTANCE.getMapper().toVisit(visitRepository.findById(id).orElseThrow(NotFoundException::new));
    }

    public PagedCollection<Visit> find(UUID id, UUID venueId, UUID directorId, UUID conductorId, UUID composerId, UUID compositionId, UUID artistId, UUID attendeeId, UUID compositionTypeId,
                                       UUID productionId,
                                       long pageSize, long page, String sortBy) {
        List<Visit> res = new ArrayList<>();
        if (id != null) {
            res.add(visitInfo(id));
        }
        if (venueId != null) {
            res.addAll(visitRepository.findByVenueIdIn(List.of(venueId)).stream().map(mapper::toVisit).toList());
        }
        if (conductorId != null) {
            res.addAll(visitRepository.findByConductorIdIn(List.of(conductorId)).stream().map(mapper::toVisit).toList());
        }
        if (directorId != null) {
            res.addAll(visitRepository.findByDirectorIdIn(List.of(directorId)).stream().map(mapper::toVisit).toList());
        }
        if (productionId != null) {
            res.addAll(visitRepository.findByProductionIdsIn(List.of(productionId)).stream().map(mapper::toVisit).toList());
        }
        if (artistId != null) {
            res.addAll(visitRepository.findByArtistIdsIn(List.of(artistId)).stream().map(mapper::toVisit).toList());
        }
        if (attendeeId != null) {
            res.addAll(visitRepository.findByAttendeeIdsIn(List.of(attendeeId)).stream().map(mapper::toVisit).toList());
        }
        Set<UUID> compositionIds = new HashSet<>();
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
            res.addAll(visitRepository.findByCompositionIdsIn(compositionIds).stream().map(mapper::toVisit).toList());
        }
        SortBy sort = SortBy.withDefault(sortBy, SortBy.FIELD_DATE);
        return paging(dbSortService.orderByDb(res, Visit::getId, DbSortService.Table.VISIT, sort)
                .stream()
                .sorted(SortComparator.of(sort))
                .toList(), pageSize, page);
    }

    @Transactional
    public Visit create(VisitWrite visit) {
        return mapper.toVisit(visitRepository.saveAndFlush(VisitEntity.builder()
                .date(visit.getDate())
                .venueId(visit.getVenueId())
                .conductorId(visit.getConductorId())
                .productionIds(visit.getProductionIds())
                .attendeeIds(visit.getAttendeeIds())
                .artistIds(visit.getArtistIds())
                .ticketPrice(visit.getTicketPrice())
                .notes(visit.getNotes())
                .build()));
    }

    @Transactional
    public Visit update(UUID id, VisitWrite changes) {
        VisitEntity entity = visitRepository.findById(id).orElseThrow(NotFoundException::new);
        entity.setDate(changes.getDate());
        entity.setVenueId(changes.getVenueId());
        entity.setConductorId(changes.getConductorId());
        entity.setProductionIds(changes.getProductionIds() == null ? new java.util.HashSet<>() : changes.getProductionIds());
        entity.setAttendeeIds(changes.getAttendeeIds() == null ? new java.util.HashSet<>() : changes.getAttendeeIds());
        entity.setArtistIds(changes.getArtistIds() == null ? new java.util.HashSet<>() : changes.getArtistIds());
        entity.setTicketPrice(changes.getTicketPrice());
        entity.setNotes(changes.getNotes());
        return mapper.toVisit(visitRepository.saveAndFlush(entity));
    }

    /**
     * Слияние двух визитов: {@code keepId} сохраняется с переданными полями, {@code removeId} удаляется.
     * Входящих ссылок на визит в других сущностях нет; ссылки внутри визита не переносятся.
     */
    @Transactional
    public Visit merge(UUID keepId, UUID removeId, VisitWrite changes) {
        PersonService.checkMergeIds(keepId, removeId);
        VisitEntity entity = visitRepository.findById(keepId).orElseThrow(NotFoundException::new);
        if (visitRepository.findById(removeId).isEmpty()) {
            throw new NotFoundException();
        }
        entity.setDate(changes.getDate());
        entity.setVenueId(changes.getVenueId());
        entity.setConductorId(changes.getConductorId());
        entity.setProductionIds(changes.getProductionIds() == null ? new java.util.HashSet<>() : changes.getProductionIds());
        entity.setAttendeeIds(changes.getAttendeeIds() == null ? new java.util.HashSet<>() : changes.getAttendeeIds());
        entity.setArtistIds(changes.getArtistIds() == null ? new java.util.HashSet<>() : changes.getArtistIds());
        entity.setTicketPrice(changes.getTicketPrice());
        entity.setNotes(changes.getNotes());
        visitRepository.saveAndFlush(entity);

        delete(removeId);

        return mapper.toVisit(visitRepository.findById(keepId).orElseThrow(NotFoundException::new));
    }

    @Transactional
    public void delete(UUID id) {
        visitRepository.findById(id).orElseThrow(NotFoundException::new);
        visitRepository.deleteById(id);
    }
}
