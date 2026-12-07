package sr3u.showvisitskeeper.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sr3u.showvisitskeeper.dto.smart.CompositionType;
import sr3u.showvisitskeeper.dto.smart.annotations.RepositoryHolder;
import sr3u.showvisitskeeper.dto.write.CompositionTypeWrite;
import sr3u.showvisitskeeper.entities.CompositionTypeEntity;
import sr3u.showvisitskeeper.exceptions.NotFoundException;
import sr3u.showvisitskeeper.repo.repositories.CompositionTypeRepository;
import sr3u.showvisitskeeper.repo.service.CompositionRepositoryService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CompositionTypeService {
    private final CompositionTypeRepository compositionRepository;
    private final CompositionRepositoryService compositionServiceRepository;

    public CompositionType compositionTypeInfo(UUID id) {
        return RepositoryHolder.INSTANCE.getMapper().toCompositionType(compositionRepository.findById(id).orElseThrow(NotFoundException::new));
    }

    @Transactional
    public CompositionType create(CompositionTypeWrite compositionType) {
        return RepositoryHolder.INSTANCE.getMapper().toCompositionType(compositionRepository.saveAndFlush(CompositionTypeEntity.builder()
                .value(compositionType.getValue())
                .shortName(compositionType.getShortName())
                .avatarUrl(compositionType.getAvatarUrl())
                .createdAt(LocalDateTime.now())
                .build()));
    }

    @Transactional
    public CompositionType update(UUID id, CompositionTypeWrite changes) {
        CompositionTypeEntity entity = compositionRepository.findById(id).orElseThrow(NotFoundException::new);
        entity.setValue(changes.getValue());
        entity.setShortName(changes.getShortName());
        entity.setAvatarUrl(changes.getAvatarUrl());
        return RepositoryHolder.INSTANCE.getMapper().toCompositionType(compositionRepository.saveAndFlush(entity));
    }

    /**
     * Слияние двух типов произведения: {@code keepId} сохраняется с переданными полями,
     * все ссылки на {@code removeId} переносятся на {@code keepId}, {@code removeId} удаляется.
     */
    @Transactional
    public CompositionType merge(UUID keepId, UUID removeId, CompositionTypeWrite changes) {
        PersonService.checkMergeIds(keepId, removeId);
        CompositionTypeEntity entity = compositionRepository.findById(keepId).orElseThrow(NotFoundException::new);
        if (compositionRepository.findById(removeId).isEmpty()) {
            throw new NotFoundException();
        }
        entity.setValue(changes.getValue());
        entity.setShortName(changes.getShortName());
        entity.setAvatarUrl(changes.getAvatarUrl());
        compositionRepository.saveAndFlush(entity);

        compositionServiceRepository.findByTypeId(removeId).forEach(composition -> {
            composition.setTypeId(keepId);
            compositionServiceRepository.saveAndFlush(composition);
        });
        delete(removeId);

        return RepositoryHolder.INSTANCE.getMapper().toCompositionType(compositionRepository.findById(keepId).orElseThrow(NotFoundException::new));
    }

    @Transactional
    public void delete(UUID id) {
        compositionRepository.findById(id).orElseThrow(NotFoundException::new);
        compositionServiceRepository.findByTypeId(id).forEach(composition -> {
            composition.setTypeId(null);
            compositionServiceRepository.saveAndFlush(composition);
        });
        compositionRepository.deleteById(id);
    }
}
