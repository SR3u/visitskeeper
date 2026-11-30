# Tasks

## 1. Backend — write DTOs

- [x] 1.1 Создать `dto/write/PersonWrite`, `VenueWrite`, `CompositionTypeWrite`, `CompositionWrite`, `ProductionWrite`, `VisitWrite` — verify with `.\mvnw.cmd -DskipTests compile`

## 2. Backend — сервисы

- [x] 2.1 `PersonService.create/update` — verify with `.\mvnw.cmd test`
- [x] 2.2 `VenueService.create/update` — verify with `.\mvnw.cmd test`
- [x] 2.3 `CompositionTypeService.create/update` — verify with `.\mvnw.cmd test`
- [x] 2.4 `CompositionService.create/update` — verify with `.\mvnw.cmd test`
- [x] 2.5 `ProductionService.create/update` — verify with `.\mvnw.cmd test`
- [x] 2.6 `VisitService.create/update` — verify with `.\mvnw.cmd test`

## 3. Backend — контроллер

- [x] 3.1 `POST /item/{kind}` и `PUT /item/{kind}?id=` в `ItemController` — verify with `.\mvnw.cmd test`

## 4. Backend — синхронизация OpenAPI

- [x] 4.1 Обновить `backend/openspec.yaml` (операции POST/PUT, схемы `*Write`) — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 5. Верификация

- [x] 5.1 `.\mvnw.cmd test` — verify with `.\mvnw.cmd test`
