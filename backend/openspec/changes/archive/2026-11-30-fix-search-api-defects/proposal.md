# Proposal

## Why

При описании текущего поведения в baseline-спеках нашлись три дефекта:

- площадки в общем поиске помечаются типом `PERSON`, поэтому не находятся как `VENUE`;
- результат поиска типа произведения ссылается на `/html/person` вместо `/html/composition_type`;
- `GET /item/production/search` без `page` и `pageSize` падает с `NullPointerException` из-за распаковки `Long`.

## What Changes

- `VenueSearcher.getEntityType()` возвращает `EntityType.VENUE`.
- `CompositionTypeSearcher` формирует ссылку `/html/composition_type?id=<uuid>`.
- `ItemController.searchProduction` передаёт `unbox(pageSize)` и `unbox(page)`, как остальные поисковые эндпоинты.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

Нет. Поведение приводится в соответствие с требованиями `search-api`, сами требования не меняются, поэтому delta-спеки не нужны (`skip_specs: true`).

## Impact

- `src/main/java/sr3u/showvisitskeeper/service/VenueSearcher.java`
- `src/main/java/sr3u/showvisitskeeper/service/CompositionTypeSearcher.java`
- `src/main/java/sr3u/showvisitskeeper/controller/html/ItemController.java`
