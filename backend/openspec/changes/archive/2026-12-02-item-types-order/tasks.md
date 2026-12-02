# Tasks

## 1. Backend

- [x] 1.1 `Query`: добавить дефолтный порядок + хелпер; `getEntityOrder()` возвращает `List<String>` (`EntityType::getValue`); null/пусто→дефолт — verify `.\mvnw.cmd test`
- [x] 1.2 `StreamQuery`: поле `itemTypesOrder`, проброс, `@Override getEntityOrder()` — verify `.\mvnw.cmd test`
- [x] 1.3 `PagedQuery`: поле `itemTypesOrder`, конструктор `@Builder`, `@Override getEntityOrder()`, сохранить null-safe `page`/`pageSize` — verify `.\mvnw.cmd test`
- [x] 1.4 `SearchController /search/json` + `searchRaw`: `@RequestParam(name="item_types_order", required=false) List<EntityType>` → `.itemTypesOrder(...)` — verify `.\mvnw.cmd test` + `GET /search/json?item_types_order=PERSON`
- [x] 1.5 `backend/openspec.yaml` `/search/json` параметр `item_types_order`; `search-api` delta — verify `npx -y @fission-ai/openspec@latest validate --all`

## 2. Frontend

- [x] 2.1 `fetchSearch(term,page,pageSize,itemTypesOrder)` → `item_types_order` — verify `npm test`
- [x] 2.2 `ItemSelect` `kind`→`item_types_order`, серверная фильтрация, `matchesKind` удалён — verify `npm test`

## 3. Проверка

- [x] 3.1 `.\mvnw.cmd test` — `BUILD SUCCESS`
- [x] 3.2 `openspec validate --all`
- [x] 3.3 `npm test` (frontend)

