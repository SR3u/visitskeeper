# Proposal

## Why

`ProductionSearcher` возвращает постановки как `type = COMPOSITION` (и ссылается на `/html/composition`), что замусоривает результаты
произведений и может затенять `CompositionSearcher`. Серверный текстовый поиск по постановкам отсутствует: `GET /item/production/search`
фильтрует только по связям, а фильтрация по названию делалась на клиенте после загрузки страницы.

## What Changes

- `EntityType` получает `PRODUCTION`; общий поиск включает постановки в порядке после `VISIT`.
- `ProductionSearcher.getEntityType()` возвращает `PRODUCTION`; `type = PRODUCTION`, ссылка `/html/production?id=`.
- `GET /item/production/search` получает опциональный `s` (текст по отображаемому названию, регистр не важен), серверная фильтрация.
- `GET /search/json`: элементы постановок имеют `type = PRODUCTION`.
- Синхронизированы `backend/openspec.yaml` и `search-api`.
- Frontend `ItemSelect`/`ItemEditorDialog` используют серверный `s` для поиска постановок.

## Capabilities

### Modified Capabilities

- `search-api`: `PRODUCTION` в общем поиске; `s` у `/item/production/search`; корректный `type` постановок.

## Impact

- `backend/src/main/java/sr3u/showvisitskeeper/dto/EntityType.java`, `dto/Query.java`
- `backend/src/main/java/sr3u/showvisitskeeper/service/ProductionSearcher.java`, `ProductionService.java`
- `backend/src/main/java/sr3u/showvisitskeeper/controller/html/ItemController.java`
- `backend/openspec.yaml`, `backend/openspec/specs/search-api/spec.md`
- `frontend/showvisitskeeper/src/ItemEditorDialog.jsx`
