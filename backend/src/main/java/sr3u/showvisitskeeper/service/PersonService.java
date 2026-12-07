package sr3u.showvisitskeeper.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sr3u.showvisitskeeper.dto.smart.Person;
import sr3u.showvisitskeeper.dto.smart.annotations.RepositoryHolder;
import sr3u.showvisitskeeper.dto.write.PersonWrite;
import sr3u.showvisitskeeper.entities.PersonEntity;
import sr3u.showvisitskeeper.exceptions.BadRequestException;
import sr3u.showvisitskeeper.exceptions.NotFoundException;
import sr3u.showvisitskeeper.repo.repositories.UserRepository;
import sr3u.showvisitskeeper.repo.service.CompositionRepositoryService;
import sr3u.showvisitskeeper.repo.service.PersonRepositoryService;
import sr3u.showvisitskeeper.repo.service.ProductionRepositoryService;
import sr3u.showvisitskeeper.repo.service.VisitRepositoryService;
import sr3u.showvisitskeeper.util.References;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PersonService {

    private final PersonRepositoryService personRepository;
    private final VisitRepositoryService visitRepository;
    private final ProductionRepositoryService productionRepository;
    private final CompositionRepositoryService compositionRepository;
    private final UserRepository userRepository;

    public Person personInfo(UUID id) {
        return RepositoryHolder.INSTANCE.getMapper().toPerson(personRepository.findById(id).orElseThrow(NotFoundException::new));
    }

    @Transactional
    public Person create(PersonWrite person) {
        return RepositoryHolder.INSTANCE.getMapper().toPerson(personRepository.saveAndFlush(PersonEntity.builder()
                .type(person.getType())
                .shortName(person.getShortName())
                .fullName(person.getFullName())
                .avatarUrl(person.getAvatarUrl())
                .createdAt(LocalDateTime.now())
                .build()));
    }

    @Transactional
    public Person update(UUID id, PersonWrite changes) {
        PersonEntity entity = personRepository.findById(id).orElseThrow(NotFoundException::new);
        entity.setType(changes.getType());
        entity.setShortName(changes.getShortName());
        entity.setFullName(changes.getFullName());
        entity.setAvatarUrl(changes.getAvatarUrl());
        return RepositoryHolder.INSTANCE.getMapper().toPerson(personRepository.saveAndFlush(entity));
    }

    /**
     * Слияние двух людей: {@code keepId} сохраняется с переданными полями,
     * все ссылки на {@code removeId} переносятся на {@code keepId}, {@code removeId} удаляется.
     */
    @Transactional
    public Person merge(UUID keepId, UUID removeId, PersonWrite changes) {
        checkMergeIds(keepId, removeId);
        PersonEntity entity = personRepository.findById(keepId).orElseThrow(NotFoundException::new);
        if (personRepository.findById(removeId).isEmpty()) {
            throw new NotFoundException();
        }
        entity.setType(changes.getType());
        entity.setShortName(changes.getShortName());
        entity.setFullName(changes.getFullName());
        entity.setAvatarUrl(changes.getAvatarUrl());
        personRepository.saveAndFlush(entity);

        rewireReferences(removeId, keepId);
        delete(removeId);

        return RepositoryHolder.INSTANCE.getMapper().toPerson(personRepository.findById(keepId).orElseThrow(NotFoundException::new));
    }

    private void rewireReferences(UUID removeId, UUID keepId) {
        List<UUID> removed = List.of(removeId);
        visitRepository.findByConductorIdIn(removed).forEach(visit -> {
            visit.setConductorId(keepId);
            visitRepository.saveAndFlush(visit);
        });
        visitRepository.findByAttendeeIdsIn(removed).forEach(visit -> {
            References.replace(visit.getAttendeeIds(), removeId, keepId);
            visitRepository.saveAndFlush(visit);
        });
        visitRepository.findByArtistIdsIn(removed).forEach(visit -> {
            References.replace(visit.getArtistIds(), removeId, keepId);
            visitRepository.saveAndFlush(visit);
        });
        productionRepository.findByDirectorIdsIn(removed).forEach(production -> {
            References.replace(production.getDirectorIds(), removeId, keepId);
            productionRepository.saveAndFlush(production);
        });
        compositionRepository.findByComposerIds(removeId).forEach(composition -> {
            References.replace(composition.getComposerIds(), removeId, keepId);
            compositionRepository.saveAndFlush(composition);
        });
        userRepository.findByPersonId(removeId).forEach(user -> {
            user.setPersonId(keepId);
            userRepository.save(user);
        });
    }

    static void checkMergeIds(UUID keepId, UUID removeId) {
        if (keepId == null || removeId == null) {
            throw new BadRequestException("keepId and removeId are required");
        }
        if (keepId.equals(removeId)) {
            throw new BadRequestException("keepId and removeId must differ");
        }
    }

    @Transactional
    public void delete(UUID id) {
        personRepository.findById(id).orElseThrow(NotFoundException::new);

        visitRepository.findByConductorIdIn(List.of(id)).forEach(visit -> {
            visit.setConductorId(null);
            visitRepository.saveAndFlush(visit);
        });
        visitRepository.findByAttendeeIdsIn(List.of(id)).forEach(visit -> {
            References.remove(visit.getAttendeeIds(), id);
            visitRepository.saveAndFlush(visit);
        });
        visitRepository.findByArtistIdsIn(List.of(id)).forEach(visit -> {
            References.remove(visit.getArtistIds(), id);
            visitRepository.saveAndFlush(visit);
        });
        productionRepository.findByDirectorIdsIn(List.of(id)).forEach(production -> {
            References.remove(production.getDirectorIds(), id);
            productionRepository.saveAndFlush(production);
        });
        compositionRepository.findByComposerIds(id).forEach(composition -> {
            References.remove(composition.getComposerIds(), id);
            compositionRepository.saveAndFlush(composition);
        });

        personRepository.deleteById(id);
    }
}
