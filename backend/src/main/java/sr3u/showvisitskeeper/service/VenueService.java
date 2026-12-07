package sr3u.showvisitskeeper.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sr3u.showvisitskeeper.dto.smart.Venue;
import sr3u.showvisitskeeper.dto.smart.annotations.RepositoryHolder;
import sr3u.showvisitskeeper.dto.write.VenueWrite;
import sr3u.showvisitskeeper.entities.VenueEntity;
import sr3u.showvisitskeeper.exceptions.NotFoundException;
import sr3u.showvisitskeeper.repo.repositories.VenueRepository;
import sr3u.showvisitskeeper.repo.service.VenueRepositoryService;
import sr3u.showvisitskeeper.repo.service.VisitRepositoryService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class VenueService {
    private final VenueRepositoryService venueRepository;
    private final VisitRepositoryService visitRepository;

    public Venue venueInfo(UUID id) {
        return RepositoryHolder.INSTANCE.getMapper().toVenue(venueRepository.findById(id).orElseThrow(NotFoundException::new));
    }

    @Transactional
    public Venue create(VenueWrite venue) {
        return RepositoryHolder.INSTANCE.getMapper().toVenue(venueRepository.saveAndFlush(VenueEntity.builder()
                .shortName(venue.getShortName())
                .fullName(venue.getFullName())
                .avatarUrl(venue.getAvatarUrl())
                .createdAt(LocalDateTime.now())
                .build()));
    }

    @Transactional
    public Venue update(UUID id, VenueWrite changes) {
        VenueEntity entity = venueRepository.findById(id).orElseThrow(NotFoundException::new);
        entity.setShortName(changes.getShortName());
        entity.setFullName(changes.getFullName());
        entity.setAvatarUrl(changes.getAvatarUrl());
        return RepositoryHolder.INSTANCE.getMapper().toVenue(venueRepository.saveAndFlush(entity));
    }

    /**
     * Слияние двух площадок: {@code keepId} сохраняется с переданными полями,
     * все ссылки на {@code removeId} переносятся на {@code keepId}, {@code removeId} удаляется.
     */
    @Transactional
    public Venue merge(UUID keepId, UUID removeId, VenueWrite changes) {
        PersonService.checkMergeIds(keepId, removeId);
        VenueEntity entity = venueRepository.findById(keepId).orElseThrow(NotFoundException::new);
        if (venueRepository.findById(removeId).isEmpty()) {
            throw new NotFoundException();
        }
        entity.setShortName(changes.getShortName());
        entity.setFullName(changes.getFullName());
        entity.setAvatarUrl(changes.getAvatarUrl());
        venueRepository.saveAndFlush(entity);

        visitRepository.findByVenueIdIn(List.of(removeId)).forEach(visit -> {
            visit.setVenueId(keepId);
            visitRepository.saveAndFlush(visit);
        });
        delete(removeId);

        return RepositoryHolder.INSTANCE.getMapper().toVenue(venueRepository.findById(keepId).orElseThrow(NotFoundException::new));
    }

    @Transactional
    public void delete(UUID id) {
        venueRepository.findById(id).orElseThrow(NotFoundException::new);
        visitRepository.findByVenueIdIn(List.of(id)).forEach(visit -> {
            visit.setVenueId(null);
            visitRepository.saveAndFlush(visit);
        });
        venueRepository.deleteById(id);
    }
}
