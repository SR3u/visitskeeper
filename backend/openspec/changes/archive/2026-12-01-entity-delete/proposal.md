# Proposal

## Why

Сейчас через UI можно создавать и редактировать сущности, но нельзя удалить ошибочную запись. Пользователям нужен безопасный способ удалить человека, площадку, тип произведения, произведение, постановку или визит.

## What Changes

- Новый эндпоинт `DELETE /item/{kind}?id=<uuid>` для всех шести типов сущностей.
- Успешное удаление отвечает `204`, неизвестный идентификатор — `404`, отсутствующий или некорректный `id` — `400`.
- Перед удалением сущности очищаются ссылки на неё в других сущностях, чтобы не оставалось «висячих» UUID:
  - `person` — отвязывается от визитов (дирижёр, посетители, исполнители), постановок (режиссёры) и произведений (композиторы);
  - `venue` — отвязывается от визитов;
  - `composition_type` — отвязывается от произведений;
  - `composition` — отвязывается от постановок;
  - `production` — удаляется из списков постановок визитов;
  - `visit` — удаляется без побочных эффектов.
- Удаление выполняется в транзакции.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- `item-api`: добавлено требование удаления сущности по идентификатору.

## Impact

- `backend/src/main/java/sr3u/showvisitskeeper/controller/html/ItemController.java`
- `backend/src/main/java/sr3u/showvisitskeeper/service/*`
- `backend/src/main/java/sr3u/showvisitskeeper/repo/service/*`
- `backend/src/main/java/sr3u/showvisitskeeper/util/References.java`
- `backend/openspec.yaml`
- `backend/src/test/java/sr3u/showvisitskeeper/EntityWriteApiTests.java`
