# Proposal

## Why

Кнопки перехода в начало и в конец (первая/последняя страница) с компактной пагинацией добавлены в таблицу результатов поиска. Пользователи просят то же самое в остальных таблицах на базе `GridView`.

## What Changes

- `frontend/showvisitskeeper/src/ItemSelect.jsx`: таблица выбора сущностей (`GridView`) включает `showFirstLastPageButtons`.
- `frontend/showvisitskeeper/src/ItemViewUtil.jsx`: `createVisitsDisplay`, `createCompositionsDisplay`, `createProductionsDisplay` включают `showFirstLastPageButtons` для вложенных таблиц (`GridView`).
- `src/GridView.jsx`: без изменений логики; проп `showFirstLastPageButtons` уже реализован, компактные стили пагинации применяются при включении.

## Capabilities

### Modified Capabilities

- `frontend-search`: требование «Кнопки перехода в начало и в конец» распространяется на все таблицы на базе `GridView`, а не только на таблицу результатов поиска.

## Impact

- `src/ItemSelect.jsx`, `src/ItemViewUtil.jsx`.
- Обновление `openspec/specs/frontend-search/spec.md`.
