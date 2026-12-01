# Proposal

## Why

Карточки сущностей позволяют создавать и редактировать записи, но не удалять их. Ошибочные или устаревшие записи нельзя убрать из системы через интерфейс, поэтому пользователи вынуждены обращаться к базе напрямую.

## What Changes

- В каждой карточке сущности (`person`, `venue`, `composition_type`, `composition`, `production`, `visit`) рядом с кнопкой редактирования появляется кнопка удаления.
- Кнопка удаления доступна на мобильной, планшетной и десктопной вёрстке, а также только пользователям с ролью `WRITE`/`ADMIN`.
- Нажатие открывает диалог подтверждения с кнопками «Отмена» и «Удалить» и полем ввода кода подтверждения.
- Кнопка «Удалить» неактивна, пока не введён правильный код — последние 6 символов UUID сущности без дефисов.
- После успешного удаления карточка закрывается, заголовок возвращается к «Поиск», а выбранная сущность удаляется из локального состояния.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- `frontend-api-client`: добавлена функция удаления сущности через `DELETE /item/{kind}?id=<uuid>`.
- `frontend-entity-edit`: добавлено удаление сущности из карточки с подтверждением по коду.

## Impact

- `frontend/showvisitskeeper/src/util.js`
- `frontend/showvisitskeeper/src/ItemDeleteDialog.jsx`
- `frontend/showvisitskeeper/src/GoogleSearchBar.jsx`
- `frontend/showvisitskeeper/src/SelectedItemView.jsx`
- `frontend/showvisitskeeper/src/{PersonView,VenueView,CompositionView,CompositionTypeView,ProductionView,VisitView}.jsx`
- `frontend/showvisitskeeper/src/ItemDeleteDialog.test.jsx`
