# Tasks

## 1. URL синхронизация и навигация

- [x] 1.1 Создать `src/itemUrl.js`: `parseItemUrl`, `urlForItem`, `replaceItemUrl`, `pushItemUrl`, `itemHash` — verify with `npm test`
- [x] 1.2 `GoogleSearchBar`: `navigate` pushState с URL элемента; `applyItem`/`goTo` replaceState; очистка URL при отсутствии элемента — verify with `npx vitest run src/GoogleSearchBarHistory.test.jsx`
- [x] 1.3 Восстановление элемента из URL при загрузке (`fetchEntityOrNull`) — verify with `npm test`
- [x] 1.4 Fallback: нет текущего элемента + `user.personId` → открыть `person`, обновить URL; если сопоставленный `person` отсутствует на бэкенде — пустая страница — verify with `npm test`

## 2. Кнопка «Поделиться»

- [x] 2.1 Удалить кнопку переключения темы из верхней панели `GoogleSearchBar` — verify with `npm test`
- [x] 2.2 Добавить кнопку «Поделиться» на место кнопки темы; `navigator.share` / копирование в буфер; disabled без текущего элемента — verify with `npm test`

## 3. Окно настроек

- [x] 3.1 `ThemeContext`: `setThemeMode` (light/dark/auto) — verify with `npm test`
- [x] 3.2 Создать `src/SettingsDialog.jsx` с настройкой темы — verify with `npm test`
- [x] 3.3 `UserMenu`: пункт «Настройки», открывающий `SettingsDialog` — verify with `npx vitest run src/UserMenu.test.jsx`

## 4. Проверка и спецификации

- [x] 4.1 `npm test` — verify with `npm test`
- [x] 4.2 `npm run build` — verify with `npm run build`
- [x] 4.3 `npx -y @fission-ai/openspec@latest validate --all` — verify openspec validate passes
