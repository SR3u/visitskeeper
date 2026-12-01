# Tasks

## 1. История навигации

- [x] 1.1 Создать `src/entityHistory.js`: `HISTORY_LIMIT=256`, `entriesEqual`, `normalizeEntry`, `entryFromItem`, `openEntry` (обрезка хвоста + вперёд по следующей + лимит 256 с вытеснением старых), `removeAt`, `removeMatching` — verify with `npx vitest run src/entityHistory.test.js`
- [x] 1.2 Добавить `fetchEntityOrNull` в `src/util.js` (`GET /item/{type}?id=`, проверка `res.ok` + `_type`, `null` при ошибке) — verify with `npm test`
- [x] 1.3 Интегрировать историю в `src/GoogleSearchBar.jsx`: запись навигации, `popstate` (back/forward, браузер + Android), `history.pushState`, переход `goTo` с удалением отсутствующей и переключением на предыдущую, одна сущность/пусто — без реакции, `handleDelete` удаляет из истории — verify with `npm test`
- [x] 1.4 Добавить опциональный проп `onNavigate` в `src/SelectedItemView.jsx`, вызывать при переходе к сущности — verify with `npm test`
- [x] 1.5 Пробросить `onNavigate` из `GoogleSearchBar` в `SelectedItemView` — verify with `npm test`

## 2. Тесты

- [x] 2.1 `src/entityHistory.test.js`: лимит 256 + вытеснение, неуникальность, обрезка хвоста, следующая за текущей, `removeAt`/`removeMatching` — verify with `npx vitest run src/entityHistory.test.js`

## 3. Верификация

- [x] 3.1 `npm test` — verify with `npm test`
- [x] 3.2 `npm run build` — verify with `npm run build`
- [x] 3.3 `npx -y @fission-ai/openspec@latest validate --all` — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 4. Архивирование

- [x] 4.1 `npx -y @fission-ai/openspec@latest archive entity-navigation-history --yes` — verify with `npx -y @fission-ai/openspec@latest validate --all`

