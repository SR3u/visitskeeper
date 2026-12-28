package sr3u.showvisitskeeper.util.sort;

import sr3u.showvisitskeeper.dto.SearchListEntity;
import sr3u.showvisitskeeper.entities.DbEntity;
import sr3u.showvisitskeeper.dto.smart.Production;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Извлечение значения поля для сортировки из сущности или элемента результата поиска.
 *
 * <p>Для полей «имя или название» ({@code name}, {@code title}, {@code displayName},
 * {@code fullName}, {@code value}) если основное имя отсутствует или пустое,
 * используется {@code shortName} ({@link DbEntity#getDisplayName()}).
 * Пустые/неизвестные поля возвращают {@code null} и сортируются в конец.
 */
public final class SortValues {

    private SortValues() {
    }

    public static Object of(Object entity, String canonicalField) {
        if (entity == null || canonicalField == null) {
            return null;
        }
        return switch (canonicalField) {
            case SortBy.FIELD_NAME -> name(entity);
            case SortBy.FIELD_FULL_NAME -> fullName(entity);
            case SortBy.FIELD_SHORT_NAME -> shortName(entity);
            case SortBy.FIELD_DATE -> date(entity);
            case SortBy.FIELD_TYPE -> type(entity);
            case SortBy.FIELD_TICKET_PRICE -> ticketPrice(entity);
            case SortBy.FIELD_NOTES -> notes(entity);
            case SortBy.FIELD_CREATED_AT -> createdAt(entity);
            case SortBy.FIELD_DESCRIPTION -> description(entity);
            case SortBy.FIELD_ID -> id(entity);
            default -> null;
        };
    }

    /** Имя или название: отображаемое имя с подстановкой shortName при пустом основном имени. */
    public static String name(Object entity) {
        if (entity instanceof DbEntity db) {
            return db.getDisplayName();
        }
        if (entity instanceof Production production) {
            return production.getDisplayName();
        }
        if (entity instanceof SearchListEntity item) {
            return firstNonBlank(item.getFullName(), item.getDescription());
        }
        return null;
    }

    /** Полное имя/название; при его отсутствии или пустоте — shortName. */
    public static String fullName(Object entity) {
        if (entity instanceof DbEntity db) {
            return firstNonBlank(db.getFullName(), db.getShortName());
        }
        if (entity instanceof Production production) {
            return production.getDisplayName();
        }
        if (entity instanceof SearchListEntity item) {
            return firstNonBlank(item.getFullName(), item.getDescription());
        }
        return null;
    }

    public static String shortName(Object entity) {
        if (entity instanceof DbEntity db) {
            return db.getShortName();
        }
        if (entity instanceof SearchListEntity item) {
            return firstNonBlank(item.getFullName(), item.getDescription());
        }
        return null;
    }

    public static Object date(Object entity) {
        if (entity instanceof sr3u.showvisitskeeper.entities.VisitEntity visit) {
            return visit.getDate();
        }
        return null;
    }

    public static String type(Object entity) {
        if (entity instanceof sr3u.showvisitskeeper.entities.PersonEntity person) {
            return person.getType() == null ? null : person.getType().name();
        }
        if (entity instanceof SearchListEntity item) {
            return item.getType();
        }
        return null;
    }

    public static BigDecimal ticketPrice(Object entity) {
        if (entity instanceof sr3u.showvisitskeeper.entities.VisitEntity visit) {
            return visit.getTicketPrice();
        }
        return null;
    }

    public static String notes(Object entity) {
        if (entity instanceof sr3u.showvisitskeeper.entities.VisitEntity visit) {
            return visit.getNotes();
        }
        if (entity instanceof sr3u.showvisitskeeper.entities.ProductionEntity production) {
            return production.getNotes();
        }
        return null;
    }

    public static LocalDateTime createdAt(Object entity) {
        if (entity instanceof sr3u.showvisitskeeper.entities.PersonEntity person) {
            return person.getCreatedAt();
        }
        if (entity instanceof sr3u.showvisitskeeper.entities.VenueEntity venue) {
            return venue.getCreatedAt();
        }
        if (entity instanceof sr3u.showvisitskeeper.entities.CompositionEntity composition) {
            return composition.getCreatedAt();
        }
        if (entity instanceof sr3u.showvisitskeeper.entities.CompositionTypeEntity compositionType) {
            return compositionType.getCreatedAt();
        }
        return null;
    }

    public static String description(Object entity) {
        if (entity instanceof SearchListEntity item) {
            return item.getDescription();
        }
        return null;
    }

    public static String id(Object entity) {
        UUID id = null;
        if (entity instanceof DbEntity db) {
            id = db.getId();
        } else if (entity instanceof sr3u.showvisitskeeper.entities.ProductionEntity production) {
            id = production.getId();
        } else if (entity instanceof SearchListEntity item) {
            id = item.getId();
        }
        return id == null ? null : id.toString();
    }

    public static String firstNonBlank(String... values) {
        for (String value : values) {
            if (value != null && !value.isBlank()) {
                return value;
            }
        }
        return null;
    }
}
