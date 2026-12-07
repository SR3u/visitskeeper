package sr3u.showvisitskeeper.service;

import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import sr3u.showvisitskeeper.entities.CompositionEntity;
import sr3u.showvisitskeeper.entities.CompositionTypeEntity;
import sr3u.showvisitskeeper.entities.PersonEntity;
import sr3u.showvisitskeeper.entities.ProductionEntity;
import sr3u.showvisitskeeper.entities.VenueEntity;
import sr3u.showvisitskeeper.repo.repositories.CompositionRepository;
import sr3u.showvisitskeeper.repo.repositories.CompositionTypeRepository;
import sr3u.showvisitskeeper.repo.repositories.ImageRepository;
import sr3u.showvisitskeeper.repo.repositories.PersonRepository;
import sr3u.showvisitskeeper.repo.repositories.ProductionRepository;
import sr3u.showvisitskeeper.repo.repositories.VenueRepository;

import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Фоновая задача: для сущностей с уже существующими url картинок скачивает изображения
 * и сохраняет их локально (новая таблица {@code images} + файлы в папке картинок);
 * поле {@code avatarUrl} переписывается на локальный адрес {@code /images/{id}}.
 */
@Component
@RequiredArgsConstructor
public class ImageMigrationService {

    private static final Logger log = LoggerFactory.getLogger(ImageMigrationService.class);

    /** Старый плейсхолдер (общий), использовавшийся фронтендом. */
    public static final String LEGACY_GENERAL_PLACEHOLDER_URL =
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0I-0FDp-wBLGtpeOT-IGF8JHcmRAQiQBWneXpGk8RPA&s=10";
    /** Старый плейсхолдер (для людей), использовавшийся фронтендом. */
    public static final String LEGACY_PERSON_PLACEHOLDER_URL =
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSyuW3mEEsxF2ck3SFVq5yho3Kva3Yyt-jSCg&s";

    private final PersonRepository personRepository;
    private final VenueRepository venueRepository;
    private final CompositionRepository compositionRepository;
    private final CompositionTypeRepository compositionTypeRepository;
    private final ProductionRepository productionRepository;
    private final ImageRepository imageRepository;
    private final ImageStorageService imageStorageService;

    private final AtomicBoolean running = new AtomicBoolean(false);

    @Scheduled(
            initialDelayString = "${app.images.migration.initial-delay-ms:30000}",
            fixedDelayString = "${app.images.migration.fixed-delay-ms:3600000}"
    )
    public void migrateScheduled() {
        migrateExistingImages();
    }

    /**
     * Пройти по всем сущностям с картинками и локализовать внешние url.
     * @return сколько сущностей переписано
     */
    public int migrateExistingImages() {
        if (!running.compareAndSet(false, true)) {
            return 0;
        }
        try {
            imageStorageService.ensurePlaceholderImages();
            int migrated = 0;
            migrated += migratePersons();
            migrated += migrateVenues();
            migrated += migrateCompositions();
            migrated += migrateCompositionTypes();
            migrated += migrateProductions();
            if (migrated > 0) {
                log.info("Local image migration: {} entities updated", migrated);
            }
            return migrated;
        } finally {
            running.set(false);
        }
    }

    private int migratePersons() {
        int count = 0;
        for (PersonEntity entity : personRepository.findAll()) {
            try {
                String original = entity.getAvatarUrl();
                String local = tryLocalize(original);
                if (local != null && !local.equals(original)) {
                    entity.setAvatarUrl(local);
                    personRepository.save(entity);
                    count++;
                }
            } catch (Exception e) {
                log.warn("Cannot migrate image for person {}: {}", entity.getId(), e.getMessage());
            }
        }
        return count;
    }

    private int migrateVenues() {
        int count = 0;
        for (VenueEntity entity : venueRepository.findAll()) {
            try {
                String original = entity.getAvatarUrl();
                String local = tryLocalize(original);
                if (local != null && !local.equals(original)) {
                    entity.setAvatarUrl(local);
                    venueRepository.save(entity);
                    count++;
                }
            } catch (Exception e) {
                log.warn("Cannot migrate image for venue {}: {}", entity.getId(), e.getMessage());
            }
        }
        return count;
    }

    private int migrateCompositions() {
        int count = 0;
        for (CompositionEntity entity : compositionRepository.findAll()) {
            try {
                String original = entity.getAvatarUrl();
                String local = tryLocalize(original);
                if (local != null && !local.equals(original)) {
                    entity.setAvatarUrl(local);
                    compositionRepository.save(entity);
                    count++;
                }
            } catch (Exception e) {
                log.warn("Cannot migrate image for composition {}: {}", entity.getId(), e.getMessage());
            }
        }
        return count;
    }

    private int migrateCompositionTypes() {
        int count = 0;
        for (CompositionTypeEntity entity : compositionTypeRepository.findAll()) {
            try {
                String original = entity.getAvatarUrl();
                String local = tryLocalize(original);
                if (local != null && !local.equals(original)) {
                    entity.setAvatarUrl(local);
                    compositionTypeRepository.save(entity);
                    count++;
                }
            } catch (Exception e) {
                log.warn("Cannot migrate image for composition type {}: {}", entity.getId(), e.getMessage());
            }
        }
        return count;
    }

    private int migrateProductions() {
        int count = 0;
        for (ProductionEntity entity : productionRepository.findAll()) {
            try {
                String original = entity.getAvatarUrl();
                String local = tryLocalize(original);
                if (local != null && !local.equals(original)) {
                    entity.setAvatarUrl(local);
                    productionRepository.save(entity);
                    count++;
                }
            } catch (Exception e) {
                log.warn("Cannot migrate image for production {}: {}", entity.getId(), e.getMessage());
            }
        }
        return count;
    }

    /**
     * Локализовать значение avatarUrl. Возвращает новый локальный URL или null, если менять нечего.
     */
    String tryLocalize(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String value = raw.trim();

        // уже локальный адрес /images/{id}
        if (value.startsWith(ImageStorageService.URL_PREFIX)) {
            return null; // уже переписано
        }

        // id существующей картинки
        UUID imageId = tryParseUuid(value);
        if (imageId != null && imageRepository.findById(imageId).isPresent()) {
            return imageStorageService.servedUrl(imageId);
        }

        // старые плейсхолдеры фронтенда — сохранить локально (уже сохранены как placeholder)
        if (value.equals(LEGACY_GENERAL_PLACEHOLDER_URL)) {
            return imageStorageService.placeholderUrl();
        }
        if (value.equals(LEGACY_PERSON_PLACEHOLDER_URL)) {
            return imageStorageService.personPlaceholderUrl();
        }

        // внешние url картинок
        if (isRemoteImageUrl(value)) {
            try {
                UUID id = imageStorageService.storeFromUrl(value);
                return imageStorageService.servedUrl(id);
            } catch (Exception e) {
                log.warn("Cannot localize image url {}: {}", value, e.getMessage());
                return null; // оставить как есть, попробовать в следующий раз
            }
        }

        return null; // неизвестный формат, не трогать
    }

    static boolean isRemoteImageUrl(String value) {
        String v = value.trim();
        return v.regionMatches(true, 0, "http://", 0, "http://".length())
                || v.regionMatches(true, 0, "https://", 0, "https://".length());
    }

    private static UUID tryParseUuid(String value) {
        try {
            return UUID.fromString(value);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
