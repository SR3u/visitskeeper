# Proposal

## Why

В форме создания постановки поле «Произведение» ищет плохо: `ItemEditorDialog` передаёт в
`ItemSelect` функцию `searchCompositions`, которая загружает одну страницу
`GET /item/composition/search` и фильтрует её в браузере только по `name`/`displayName`.
Свежесозданное произведение может оказаться на другой странице и не находится; полное название
(`fullName`) игнорируется. Это противоречит остальным вложенным полям, где поиск идёт на сервере
через `GET /search/json` с `item_types_order`.

## What Changes

- `src/ItemEditorDialog.jsx`: `searchCompositions` делегирует `fetchSearch` (серверный
  `GET /search/json?s=<term>&page=<page>&pageSize=<size>&item_types_order=COMPOSITION`);
  локальная фильтрация страницы удалена. Результаты и пагинация приходят от сервера, поэтому
  находится любое произведение, включая только что созданное, по короткому и полному названию.
- Импорт `fetchCompositions` удалён из `ItemEditorDialog` (используется только в этой функции).
- Новый тест: при поиске в поле «Произведение» вызывается `fetchSearch` с `COMPOSITION`,
  `fetchCompositions` не вызывается.
- `frontend-entity-edit` spec: требование «Поиск по вложенным сущностям в редакторе»
  дополнено сценарием поиска произведения в форме постановки.

## Capabilities

### Modified Capabilities

- `frontend-entity-edit`: поиск произведения во вложенном поле формы постановки выполняется
  на сервере, без локальной фильтрации одной страницы.

## Impact

- `src/ItemEditorDialog.jsx`, новый `src/ItemEditorDialogCompositionSearch.test.jsx`.
- `openspec/specs/frontend-entity-edit/spec.md`. API и форматы данных не меняются.
