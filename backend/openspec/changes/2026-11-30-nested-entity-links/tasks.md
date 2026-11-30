# Tasks

## Идея (не реализовано, 2026-11-30)

Идея по выдаче вложенных сущностей через отдельные эндпоинты и замене развёрнутых значений в ответах на объекты-ссылки.

- [ ] 1.0 Зафиксировать идею — **выполнено** (proposal создан, задачи не выполняются)

## 1. Backend — новые эндпоинты вложенных сущностей

- [ ] 1.1 `GET /item/visit/{visitId}/conductor` — дирижёр посещения
- [ ] 1.2 `GET /item/visit/{visitId}/venue` — площадка посещения
- [ ] 1.3 `GET /item/visit/{visitId}/productions` — постановки посещения
- [ ] 1.4 `GET /item/visit/{visitId}/attendees` — посетители посещения
- [ ] 1.5 `GET /item/visit/{visitId}/artists` — артисты посещения
- [ ] 1.6 `GET /item/production/{productionId}/composition` — произведение постановки
- [ ] 1.7 `GET /item/production/{productionId}/directors` — режиссёры постановки
- [ ] 1.8 `GET /item/composition/{compositionId}/composers` — композиторы произведения
- [ ] 1.9 `GET /item/composition/{compositionId}/type` — тип произведения

## 2. Backend — ответы вместо развёрнутых значений

- [ ] 2.1 Заменить развёрнутые вложенные объекты/массивы на `{"_link": true, "_type": "object"|"list", "_url": "..."}` в ответах `/item/visit`, `/item/production`, `/item/composition` и `content[]` страниц поиска.

## 3. Backend — синхронизация OpenAPI

- [ ] 3.1 Обновить `backend/openspec.yaml` под новые эндпоинты и схемы ссылок.

## 4. Frontend — поддержка механизма

- [ ] 4.1 Обработать объекты-ссылки `_link`/`_type`/`_url` в `util.js`, `ItemViewUtil.jsx`, view components и `GridView`.
