# Proposal

## Why

Результаты поиска сейчас отсортированы жёстко заданным порядком (по дате для визитов, по отображаемому названию для остальных), и пользователь не может изменить порядок или добавить дополнительные критерии.

## What Changes

- Все эндпоинты поиска (`GET /search/json`, `/item/visit/search`, `/item/composition/search`, `/item/production/search`) принимают опциональный query-параметр `sortBy` формата `<поле1>:<порядок1>,<поле2>:<порядок2>`; порядок по умолчанию — `asc`.
- Поля сортировки по умолчанию: `date` для визитов, `name` (имя или название) для остальных сущностей.
- Для полей имени/названия при отсутствии или пустом значении подставляется `shortName`; строковые значения сортируются регистронезависимо (с приведением «ё»/«е»).
- Основной критерий сортировки выполняется на стороне БД safe SQL `ORDER BY`, остальные критерии — в памяти; в `/search/json` сортировка применяется внутри групп типов из `item_types_order`.
- `backend/openspec.yaml` дополнен параметром `SortBy`.

## Capabilities

### Modified Capabilities
- `search-api`: добавлена настраиваемая сортировка всех поисковых эндпоинтов.

## Impact

Затрагиваются `SearchController`, `ItemController`, `Query`/`StreamQuery`/`PagedQuery`, `SearcherImpl` и все `Searcher`, `VisitService`, `CompositionService`, `ProductionService`, `DbEntity`, `backend/openspec.yaml`. Новая зависимость от `util.sort.*`. Обратная совместимость сохраняется: без `sortBy` работает сортировка по умолчанию.
