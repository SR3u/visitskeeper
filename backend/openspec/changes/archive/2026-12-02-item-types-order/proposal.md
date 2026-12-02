# Proposal

## Why

Фильтрация по типу сущности в глобальном поиске сейчас делается на клиенте (например `ItemSelect.matchesKind`)
по странице, которую вернул сервер; сервер отдаёт совпадения по всем типам, считает `pages.items` по всем типам,
и при клиентской фильтрации страницы «разрежаются», а число страниц/элементов не соответствует показанному.
Порядок выдачи типов захардкожен в `Query.getEntityOrder()`. Нужно перенести фильтрацию по типу на сервер и дать
клиенту управлять **набором типов** и **порядком их выдачи**.

## What Changes

- `GET /search/json` получает опциональный параметр **`item_types_order`** — список `EntityType`
  (`PERSON`, `VENUE`, `COMPOSITION_TYPE`, `COMPOSITION`, `VISIT`, `PRODUCTION`); поддерживаются повторные параметры
  и comma-separated; **список задаёт, какие типы искать, и порядок выдачи**.
- `item_types_order` пробрасывается в `StreamQuery` и `PagedQuery`.
- `StreamQuery`/`PagedQuery` переопределяют `Query.getEntityOrder()` и возвращают `List<String>`
  (`EntityType::getValue`) из переданного списка.
- **Если `item_types_order` `null` или пустой** → `getEntityOrder()` возвращает дефолт из `public interface Query`
  (`PERSON`, `VENUE`, `COMPOSITION_TYPE`, `COMPOSITION`, `VISIT`, `PRODUCTION`).
- `SearchService.searchStream` без изменений: порядок/набор типов берётся из `query.getEntityOrder()`;
  неизвестные значения отбрасываются. `pages.items`/`pages.pages` теперь считаются **только по выбранным типам**.
- Frontend `ItemSelect`: `kind` → `item_types_order=[<KIND>]`, фильтрация по типу переносится на сервер
  (`matchesKind` удаляется); `fetchSearch` прокидывает `item_types_order`. (`searchCompositions` `/item/composition/search`
  и `searchProductions` `/item/production/search` не используют `/search/json`; они не затрагиваются.)

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- `search-api`: `GET /search/json` `item_types_order`; порядок/набор типов; дефолт при null/пусто; пагинация по выбранным типам.

## Impact

- `backend/src/main/java/sr3u/showvisitskeeper/dto/Query.java`, `StreamQuery.java`, `PagedQuery.java`
- `backend/src/main/java/sr3u/showvisitskeeper/controller/html/SearchController.java`
- `backend/openspec.yaml`, `backend/openspec/specs/search-api/spec.md`
- `frontend/showvisitskeeper/src/ItemSelect.jsx`, `frontend/showvisitskeeper/src/util.js`
