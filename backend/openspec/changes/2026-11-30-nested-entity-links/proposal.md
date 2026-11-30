# Proposal

## Why

Ответы REST API (`GET /item/visit`, `GET /item/production`, `GET /item/composition` и страницы поиска `GET /item/*/search`, содержащие их в `content[]`) сейчас разворачивают вложенные сущности (conductor, productions, attendees, artists, venue, composition, directors, composers, type) прямо в JSON-ответах.

Клиент при работе с «контекстом» посещения или постановки вынужден разбирать уже развёрнутые вложенные объекты/массивы, а для получения отдельной связанной сущности — делать дополнительный запрос.

## What Changes

**BREAKING** — изменяются ответы существующих эндпоинтов:

- для одиночной вложенной сущности вместо развёрнутого объекта возвращается объект-ссылка:
  `{"_link": true, "_type": "object", "_url": "<ссылка на получение сущности>"}`;
- для массива вложенных сущностей вместо массива объектов возвращается объект-ссылка:
  `{"_link": true, "_type": "list", "_url": "<ссылка на получение списка>"}`.

Новые эндпоинты выдачи вложенных сущностей:

- `GET /item/visit/{visitId}/conductor` — дирижёр посещения;
- `GET /item/visit/{visitId}/venue` — площадка посещения;
- `GET /item/visit/{visitId}/productions` — постановки посещения;
- `GET /item/visit/{visitId}/attendees` — посетители посещения;
- `GET /item/visit/{visitId}/artists` — артисты посещения;
- `GET /item/production/{productionId}/composition` — произведение постановки;
- `GET /item/production/{productionId}/directors` — режиссёры постановки;
- `GET /item/composition/{compositionId}/composers` — композиторы произведения;
- `GET /item/composition/{compositionId}/type` — тип произведения.

## Capabilities

### New Capabilities

- `item-nested-endpoints`: выдача вложенных сущностей отдельными GET-эндпоинтами.

### Modified Capabilities

- `item-api`: ответы деталей меняются — вместо развёрнутых вложенных значений возвращаются объекты-ссылки `_link`/`_type`/`_url`.

## Impact

- `backend/src/main/java/sr3u/showvisitskeeper/controller/html/ItemController.java`
- `backend/src/main/java/sr3u/showvisitskeeper/service/*`
- `backend/src/main/java/sr3u/showvisitskeeper/dto/smart/*`
- `backend/openspec.yaml`
- `frontend/showvisitskeeper/src/util.js`, `ItemViewUtil.jsx`, view components, `GridView.jsx`
