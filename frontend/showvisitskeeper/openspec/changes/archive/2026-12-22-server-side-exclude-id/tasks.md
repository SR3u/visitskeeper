# Tasks

## 1. Исключение текущей сущности на сервере

- [x] 1.1 `src/util.js`: `fetchSearch` передаёт опциональный `excludeId` параметром `excludeId` — verify with `npm test`
- [x] 1.2 `src/ItemMergeSearchDialog.jsx`: передавать `excludeId` в `fetchSearch`, удалить локальный `.filter(...)` над `res.content` — verify with `npm test`

## 2. Тесты

- [x] 2.1 `src/ItemMergeSearchDialogExcludeId.test.jsx`: запрос содержит `excludeId`, ответ не фильтруется локально — verify with `npm test`
- [x] 2.2 Регрессия `npm test` — 38 файлов, 165 тестов — verify with `npm test`

## 3. Спецификация

- [x] 3.1 Дельты `frontend-api-client` и `frontend-entity-edit` — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 4. Проверка

- [x] 4.1 `npm test` — все тесты зелёные — verify with `npm test`
- [x] 4.2 `npm run build` — сборка успешна — verify with `npm run build`
- [x] 4.3 `npx -y @fission-ai/openspec@latest validate --all` — 10 passed, 0 failed — verify with `npx -y @fission-ai/openspec@latest validate --all`
