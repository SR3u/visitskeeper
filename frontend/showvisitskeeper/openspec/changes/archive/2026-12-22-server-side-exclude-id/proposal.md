# Proposal

## Why

Окно поиска второй сущности для слияния (`ItemMergeSearchDialog`) исключало текущую сущность
локально из уже полученной страницы `/search/json`. Сервер при этом учитывал её в `pages.items`
и в размере страницы, поэтому таблица могла показывать меньше строк, чем `pageSize`, а нужная
сущность — оказаться на другой странице. Это последний случай фильтрации загруженного списка
сущностей на клиенте.

## What Changes

- `src/util.js`: `fetchSearch(term, page, pageSize, itemTypesOrder, excludeId)` передаёт
  опциональный `excludeId` в `GET /search/json` как параметр запроса.
- `src/ItemMergeSearchDialog.jsx`: передаёт `excludeId` на сервер, локальный `.filter(...)` над
  `res.content` удалён. Защита от клика по текущей сущности в `handleItemClick` сохраняется.
- Новый тест: запрос содержит `excludeId`, ответ используется без локальной фильтрации.
- Дельты спец：`frontend-api-client` (параметр `excludeId` у `/search/json`) и
  `frontend-entity-edit` (исключение текущей сущности на сервере).

## Capabilities

### Modified Capabilities

- `frontend-api-client`: клиент поиска поддерживает параметр `excludeId`.
- `frontend-entity-edit`: поиск пары для слияния исключает текущую сущность на сервере.

## Impact

- `src/util.js`, `src/ItemMergeSearchDialog.jsx`, новый
  `src/ItemMergeSearchDialogExcludeId.test.jsx`.
- `openspec/specs/frontend-api-client/spec.md`, `openspec/specs/frontend-entity-edit/spec.md`.
  Внешний формат ответа не меняется.
