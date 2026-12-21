# Proposal

## Why

В окне поиска сущности для слияния (`ItemMergeSearchDialog`) текущая сущность исключалась из
результатов на клиенте — после того как сервер уже сформировал страницу. Из-за этого она
учитывалась в `pages.items`/`pages.pages`, занимала место в странице (строк становится меньше,
чем `pageSize`) и могла «съесть» строку, которая должна была попасть в текущую страницу.
Это тот же дефект «разреженных страниц», что и у ранее убранной клиентской фильтрации по типу.

## What Changes

- `GET /search/json` получает опциональный параметр `excludeId` (UUID) — Identity исключаемой
  сущности. Параметр передаётся в `PagedQuery`/`StreamQuery` и применяется в
  `SearchService.searchStream` до paginate: исключённая сущность не попадает в `content` и не
  учитывается в `pages.items`. Режимы `page`/`pageSize` и `skip`/`limit` обрабатываются одинаково.
- `backend/openspec.yaml`: новый параметр `excludeId` у `/search/json`.
- `search-api` spec: новое требование об исключении сущности из результатов поиска.
- Тест `SearchExcludeIdApiTests`: исключение в обоих режимах пагинации, корректность
  `pages.items`, работа без параметра.

**Не breaking:** без `excludeId` поведение `/search/json` не меняется.

## Capabilities

### Modified Capabilities

- `search-api`: общий поиск поддерживает исключение сущности по идентификатору на стороне сервера.

## Impact

- `controller/html/SearchController.java`, `dto/Query.java`, `dto/StreamQuery.java`,
  `dto/PagedQuery.java`, `service/SearchService.java`.
- `backend/openspec.yaml`, `backend/openspec/specs/search-api/spec.md`.
- Тест `backend/src/test/java/sr3u/showvisitskeeper/SearchExcludeIdApiTests.java`.
