package sr3u.showvisitskeeper.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sr3u.showvisitskeeper.dto.smart.Person;
import sr3u.showvisitskeeper.dto.smart.annotations.RepositoryHolder;
import sr3u.showvisitskeeper.dto.write.PersonWrite;
import sr3u.showvisitskeeper.entities.PersonEntity;
import sr3u.showvisitskeeper.exceptions.NotFoundException;
import sr3u.showvisitskeeper.repo.service.PersonRepositoryService;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PersonService {

    private final PersonRepositoryService personRepository;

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
}
