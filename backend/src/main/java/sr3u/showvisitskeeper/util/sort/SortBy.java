package sr3u.showvisitskeeper.util.sort;

import sr3u.showvisitskeeper.dto.EntityType;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Спецификация сортировки запроса вида {@code <поле1>:<порядок1>,<поле2>:<порядок2>}.
 *
 * <p>Порядок по умолчанию — по возрастанию ({@code asc}); поле без явного порядка
 * считается возрастающим. Пустая/отсутствующая спецификация означает сортировку
 * по умолчанию для конкретного эндпоинта ({@link #defaultCriterion(EntityType)}).
 */
public final class SortBy {

    /** Сортировка по умолчанию для каждого типа: дата для визитов, имя/название для остальных. */
    public static final String FIELD_DEFAULT = "default";
    public static final String FIELD_NAME = "name";
    public static final String FIELD_FULL_NAME = "fullName";
    public static final String FIELD_SHORT_NAME = "shortName";
    public static final String FIELD_DATE = "date";
    public static final String FIELD_TYPE = "type";
    public static final String FIELD_TICKET_PRICE = "ticketPrice";
    public static final String FIELD_NOTES = "notes";
    public static final String FIELD_CREATED_AT = "createdAt";
    public static final String FIELD_DESCRIPTION = "description";
    public static final String FIELD_ID = "id";

    private static final Map<String, String> FIELD_ALIASES = Map.ofEntries(
            Map.entry("default", FIELD_DEFAULT),
            Map.entry("name", FIELD_NAME),
            Map.entry("title", FIELD_NAME),
            Map.entry("displayname", FIELD_NAME),
            Map.entry("display_name", FIELD_NAME),
            Map.entry("fullname", FIELD_FULL_NAME),
            Map.entry("full_name", FIELD_FULL_NAME),
            Map.entry("value", FIELD_FULL_NAME),
            Map.entry("shortname", FIELD_SHORT_NAME),
            Map.entry("short_name", FIELD_SHORT_NAME),
            Map.entry("date", FIELD_DATE),
            Map.entry("type", FIELD_TYPE),
            Map.entry("ticketprice", FIELD_TICKET_PRICE),
            Map.entry("ticket_price", FIELD_TICKET_PRICE),
            Map.entry("notes", FIELD_NOTES),
            Map.entry("createdat", FIELD_CREATED_AT),
            Map.entry("created_at", FIELD_CREATED_AT),
            Map.entry("description", FIELD_DESCRIPTION),
            Map.entry("id", FIELD_ID)
    );

    public static final SortBy EMPTY = new SortBy(List.of());

    /** Каноническое имя поля или {@code null}, если поле неизвестно. */
    public static String canonicalField(String raw) {
        if (raw == null) {
            return null;
        }
        String key = raw.trim().toLowerCase(Locale.ROOT);
        return FIELD_ALIASES.get(key);
    }

    public record Criterion(String field, boolean descending) {
    }

    private final List<Criterion> criteria;

    private SortBy(List<Criterion> criteria) {
        this.criteria = List.copyOf(criteria);
    }

    public List<Criterion> getCriteria() {
        return criteria;
    }

    public boolean isEmpty() {
        return criteria.isEmpty();
    }

    /** Первое (основное) условие сортировки или {@code null}. */
    public Criterion first() {
        return criteria.isEmpty() ? null : criteria.get(0);
    }

    /**
     * Разбирает строку сортировки. Неизвестные поля и пустые элементы пропускаются.
     * Направление: {@code desc}/{@code descending}/{@code down}/{@code -1} — по убыванию,
     * всё остальное (включая отсутствие направления) — по возрастанию.
     */
    public static SortBy parse(String raw) {
        if (raw == null || raw.isBlank()) {
            return EMPTY;
        }
        List<Criterion> result = new ArrayList<>();
        for (String part : raw.split(",", -1)) {
            String token = part.trim();
            if (token.isEmpty()) {
                continue;
            }
            String[] kv = token.split(":", -1);
            String field = canonicalField(kv[0]);
            if (field == null) {
                continue;
            }
            boolean descending = kv.length > 1 && isDescending(kv[1]);
            result.add(new Criterion(field, descending));
        }
        return result.isEmpty() ? EMPTY : new SortBy(result);
    }

    /** Сортировка по умолчанию для типа сущности: визиты — дата, остальные — имя/название. */
    public static Criterion defaultCriterion(EntityType type) {
        return type == EntityType.VISIT
                ? new Criterion(FIELD_DATE, false)
                : new Criterion(FIELD_NAME, false);
    }

    /** Возвращает разобранную сортировку или критерий по умолчанию для типа сущности. */
    public static SortBy forType(EntityType type, String raw) {
        Criterion def = defaultCriterion(type);
        SortBy parsed = parse(raw);
        return parsed.isEmpty() ? new SortBy(List.of(def)) : parsed.resolveDefault(def.field());
    }

    /** Возвращает разобранную сортировку или критерий по умолчанию для заданного поля. */
    public static SortBy withDefault(String raw, String defaultField) {
        String field = canonicalField(defaultField);
        SortBy parsed = parse(raw);
        if (parsed.isEmpty()) {
            return field == null ? EMPTY : new SortBy(List.of(new Criterion(field, false)));
        }
        return field == null ? parsed : parsed.resolveDefault(field);
    }

    /**
     * Заменяет псевдополе {@link #FIELD_DEFAULT} на конкретное поле для given defaultField,
     * сохраняя направление каждого критерия и их порядок.
     */
    public SortBy resolveDefault(String defaultField) {
        if (criteria.stream().noneMatch(c -> FIELD_DEFAULT.equals(c.field()))) {
            return this;
        }
        String field = canonicalField(defaultField);
        if (field == null || FIELD_DEFAULT.equals(field)) {
            return this;
        }
        List<Criterion> resolved = criteria.stream()
                .map(c -> FIELD_DEFAULT.equals(c.field()) ? new Criterion(field, c.descending()) : c)
                .toList();
        return new SortBy(resolved);
    }

    private static boolean isDescending(String raw) {
        if (raw == null) {
            return false;
        }
        String value = raw.trim().toLowerCase(Locale.ROOT);
        return value.equals("desc") || value.equals("descending") || value.equals("down") || value.equals("-1");
    }
}
