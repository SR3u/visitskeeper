# Tasks

## 1. Spec

- [x] 1.1 Создать proposal и дельту `frontend-search` с требованием об адаптивной ширине панели — проверено `npx -y @fission-ai/openspec@latest validate --all`

## 2. Реализация

- [x] 2.1 Ограничить ширину панели поиска `maxWidth: '100vw'` и устранить горизонтальное переполнение (`overflowX`, отступ `List`) — проверено `npm run build`
- [x] 2.2 Перевести колонки `searchResultName` и `translatedType` на `flex` + `minWidth` — проверено `npm test`
- [x] 2.3 Добавить тест ширины панели и колонок таблицы — проверено `npm test`

## 3. Завершение

- [x] 3.1 Прогнать полный набор проверок: `npm test` (36 файлов, 163 теста), `npm run build`, `npx -y @fission-ai/openspec@latest validate --all`
- [x] 3.2 Перенести требование в `openspec/specs/frontend-search/spec.md` и заархивировать change
