# Tasks

## 1. Spec

- [x] 1.1 Создать proposal и MODIFIED-дельту `frontend-entity-edit` — проверено `npx -y @fission-ai/openspec@latest validate --all`

## 2. Реализация

- [x] 2.1 Передать `canCreatePerson` и `onCreatePerson` в `ItemSelect` в `src/UserEditDialog.jsx` — проверено `npx vitest run src/UserEditDialogCreatePerson.test.jsx`
- [x] 2.2 Передать `canCreatePerson={canWrite}` из `useAuth()` в `src/UserMenu.jsx` и `src/UsersAdminDialog.jsx` — проверено `npx vitest run src/UserMenu.test.jsx`
- [x] 2.3 Добавить тесты для `WRITE`/`ADMIN`/`READ` и сохранения созданного `personId` в `src/UserEditDialogCreatePerson.test.jsx` — проверено `npx vitest run src/UserEditDialogCreatePerson.test.jsx`

## 3. Завершение

- [x] 3.1 Прогнать проверки: `npx vitest run --maxWorkers=2` (40 файлов, 177 тестов), `npm run build`, `npx -y @fission-ai/openspec@latest validate --all`
- [x] 3.2 Применить дельту к `openspec/specs/frontend-entity-edit/spec.md` и заархивировать change
