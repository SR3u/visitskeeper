# Tasks

## 1. Backend — исправление типа постановок

- [x] 1.1 `EntityType.PRODUCTION` и `Query.getEntityOrder()` — verify with `.\mvnw.cmd test`
- [x] 1.2 `ProductionSearcher` возвращает `PRODUCTION`, `type=PRODUCTION`, url `/html/production?id=` — verify with `.\mvnw.cmd test`

## 2. Backend — серверный поиск постановок

- [x] 2.1 `GET /item/production/search?s=` + `ProductionService.find(..., s)` — verify with `.\mvnw.cmd test`

## 3. Синхронизация

- [x] 3.1 `backend/openspec.yaml`, `search-api` — verify with `npx -y @fission-ai/openspec@latest validate --all`
- [x] 3.2 Frontend `ItemEditorDialog` использует серверный `s` — verify with `npm test && npm run build`
