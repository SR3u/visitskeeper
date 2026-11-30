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

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class VenueService {
    private final VenueRepositoryService venueRepository;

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
}
