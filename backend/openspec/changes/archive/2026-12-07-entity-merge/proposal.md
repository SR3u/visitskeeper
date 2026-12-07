# Proposal

## Why

В данных встречаются дубликаты сущностей, в том числе с опечатками. Нужно объединять две сущности одного типа без потери ссылок и без ручной правки всех связанных записей.

## What Changes

- Добавлен эндпоинт `POST /item/{kind}/merge?keepId=<uuid>&removeId=<uuid>`, где `kind` — одно из `person`, `composition`, `composition_type`, `production`, `venue`, `visit`.
- Тело запроса — схема `*Write` с полным набором изменяемых полей оставшейся сущности (результат слияния, выбранный пользователем).
- `keepId` — сущность, которая остаётся и сохраняется с переданными полями; `removeId` — сущность, которая удаляется; `keepId` и `removeId` обязательны и SHALL отличаться.
- Все ссылки на `removeId` в других сущностях заменяются на `keepId`; дубликаты ссылок в множествах (`Set<UUID>`) не создаются; если ссылка на `keepId` уже была, ссылка на `removeId` просто удаляется.
- Затронутые ссылки:
  - `person` — `VisitEntity.conductorId`, `VisitEntity.attendeeIds`, `VisitEntity.artistIds`, `ProductionEntity.directorIds`, `CompositionEntity.composerIds`, `UserEntity.personId`;
  - `venue` — `VisitEntity.venueId`;
  - `composition_type` — `CompositionEntity.typeId`;
  - `composition` — `ProductionEntity.compositionId`;
  - `production` — `VisitEntity.productionIds`;
  - `visit` — входящих ссылок нет.
- Операция выполняется в транзакции; ответ `200` содержит JSON оставшейся сущности; `removeId` после слияния отвечает `404`.
- Неизвестный `keepId`/`removeId` — `404`; `keepId == removeId`, отсутствующие/некорректные параметры — `400`.
- Требуется роль `WRITE`/`ADMIN` (как для других не-GET операций `/item/**`).

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- `item-api`: добавлено требование слияния двух сущностей одного типа с переносом ссылок и удалением дубликата.

## Impact

- `backend/src/main/java/sr3u/showvisitskeeper/controller/html/ItemController.java`
- `backend/src/main/java/sr3u/showvisitskeeper/service/*` (`Person`, `Venue`, `Composition`, `CompositionType`, `Production`, `Visit` `Service.merge`)
- `backend/src/main/java/sr3u/showvisitskeeper/util/References.java`
- `backend/src/main/java/sr3u/showvisitskeeper/repo/repositories/UserRepository.java`
- `backend/openspec.yaml`
- `backend/src/test/java/sr3u/showvisitskeeper/EntityMergeApiTests.java`
