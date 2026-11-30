# Proposal

## Why

API сейчас доступно только для чтения (HTTP GET). Frontend требует создание и редактирование сущностей,
для которых есть экраны. Нужен write-API.

## What Changes

- Новые write-эндпоинты `POST /item/{kind}` (создание) и `PUT /item/{kind}?id=<uuid>` (обновление)
  для `kind` ∈ `person`, `venue`, `composition_type`, `composition`, `production`, `visit`.
- Новые схемы запросов `PersonWrite`, `VenueWrite`, `CompositionTypeWrite`, `CompositionWrite`, `ProductionWrite`, `VisitWrite`
  в `backend.openspec.yaml` (`components.schemas`), пакет `sr3u.showvisitskeeper.dto.write`.
- Ответ — созданная/обновлённая сущность с `_type` и `id`; обновление отсутствующей сущности — `404`.
- `backend/openspec.yaml` обновлён под новые операции.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- `item-api`: добавлены операции создания и обновления сущностей (POST/PUT).

## Impact

- `backend/src/main/java/sr3u/showvisitskeeper/controller/html/ItemController.java`
- `backend/src/main/java/sr3u/showvisitskeeper/service/*`
- `backend/src/main/java/sr3u/showvisitskeeper/dto/write/*` (new)
- `backend/openspec.yaml`
