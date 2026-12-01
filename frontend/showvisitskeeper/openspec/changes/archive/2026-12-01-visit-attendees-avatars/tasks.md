# Tasks

## 1. Реализация

- [x] 1.1 В `src/VisitView.jsx`, блок «Посетители», передать `person.avatarUrl` и `forceAvatar=true` в `selectableItem`, как для исполнителей — verify with `npm test`
- [x] 1.2 Добавить тест `src/VisitViewAttendees.test.jsx`, проверяющий вызов `selectableItem` для посетителей с `avatarUrl` и `forceAvatar`, аналогично исполнителям — verify with `npx vitest run src/VisitViewAttendees.test.jsx`

## 2. Верификация

- [x] 2.1 `npm test` — verify with `npm test`
- [x] 2.2 `npm run build` — verify with `npm run build`
- [x] 2.3 `npx -y @fission-ai/openspec@latest validate --all` — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 3. Архивирование

- [x] 3.1 Перенести change в `openspec/changes/archive/2026-12-01-visit-attendees-avatars` — verify with `npx -y @fission-ai/openspec@latest validate --all`

