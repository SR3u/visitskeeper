# Tasks

## 1. Серверный поиск произведения в форме постановки

- [x] 1.1 `src/ItemEditorDialog.jsx`: `searchCompositions` вызывает `fetchSearch(term, page, pageSize, kindItems)`, убрать локальную фильтрацию `fetchCompositions` — verify with `npm test`
- [x] 1.2 `src/ItemEditorDialog.jsx`: удалить неиспользуемый импорт `fetchCompositions` — verify with `npm run build`

## 2. Тесты

- [x] 2.1 `src/ItemEditorDialogCompositionSearch.test.jsx`: при вводе в поле «Произведение» вызывается `fetchSearch` с `item_types_order=['COMPOSITION']`, `fetchCompositions` не вызывается — verify with `npm test`
- [x] 2.2 Регрессия `npm test` — 37 файлов, 164 теста — verify with `npm test`

## 3. Спецификация

- [x] 3.1 `frontend-entity-edit` spec delta: сценарий поиска произведения в форме постановки — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 4. Проверка

- [x] 4.1 `npm test` — все тесты зелёные — verify with `npm test`
- [x] 4.2 `npm run build` — сборка успешна — verify with `npm run build`
- [x] 4.3 `npx -y @fission-ai/openspec@latest validate --all` — 10 passed, 0 failed — verify with `npx -y @fission-ai/openspec@latest validate --all`
