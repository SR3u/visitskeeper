# Proposal

## Why

`ItemSelect` фильтровал `kind` на клиенте (`matchesKind`) по странице `/search/json`, из-за чего страницы «разрежались»,
а `pages.items` считалось по всем типам. Бэкенд `GET /search/json` получил `item_types_order`. Перенести фильтрацию по типу
на сервер.

## What Changes

- `fetchSearch(term, page, pageSize, itemTypesOrder)` прокидывает `item_types_order` (comma-separated EntityType).
- `ItemSelect` `kind` -> `item_types_order=[<KIND>.toUpperCase()]`, передаётся `fetchItems`/`fetchSearch`; клиентский
  `matchesKind` удалён; `kind` не делается на клиенте.
- `ItemEditorDialog` `searchPersons`/`searchVenues`/`searchCompositionsType` прокидывают `kindItems`.
- `searchCompositions` (`GET /item/composition/search` + клиентский `name`-фильтр) и `searchProductions`
  (`GET /item/production/search?s=`) не затронуты (не `/search/json`).

## Capabilities

### Modified Capabilities

- `frontend-entity-edit`: поиск вложенных сущностей в редакторе — фильтрация по типу на сервере.
- `frontend-search`: `/search/json` `item_types_order`.

## Impact

- `frontend/showvisitskeeper/src/ItemSelect.jsx`, `ItemEditorDialog.jsx`, `util.js`
