# Tasks

## 1. Spec

- [x] 1.1 Создать proposal и ADDED-дельту `frontend-entity-edit` — проверено `npx -y @fission-ai/openspec@latest validate --all`

## 2. Реализация

- [x] 2.1 Добавить `createAndFetchItem` в `src/util.js` — проверено `npx vitest run`
- [x] 2.2 Добавить кнопку «+», форму создания, выбор созданной сущности, обновление результатов и сообщение об ошибке в `src/ItemSelect.jsx` — проверено `npx vitest run src/ItemSelectCreateEntity.test.jsx`
- [x] 2.3 Передавать `onCreateEntity` во все `ItemSelect` и поддерживать `error` в `src/ItemEditorDialog.jsx` — проверено `npx vitest run src/ItemSelectCreateEntity.test.jsx`
- [x] 2.4 Добавить тесты создания связанных сущностей, включая рекурсивную цепочку, в `src/ItemSelectCreateEntity.test.jsx` — проверено `npx vitest run src/ItemSelectCreateEntity.test.jsx`

## 3. Завершение

- [x] 3.1 Прогнать проверки: `npx vitest run --maxWorkers=2` (39 файлов, 171 тест), `npm run build`, `npx -y @fission-ai/openspec@latest validate --all`
- [x] 3.2 Применить дельту к `openspec/specs/frontend-entity-edit/spec.md` и заархивировать change
