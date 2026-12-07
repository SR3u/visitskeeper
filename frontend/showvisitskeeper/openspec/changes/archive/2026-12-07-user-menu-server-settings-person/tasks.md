# Tasks

## 1. Меню пользователя

- [x] 1.1 Загружать сопоставленный `PERSON` по `user.personId` — verify with `npx vitest run src/UserMenu.test.jsx`
- [x] 1.2 Показывать `PERSON` вверху меню с `avatarUrl`, `fullName` / `shortName` / `id`, fallback по порядку — verify with `npx vitest run src/UserMenu.test.jsx`
- [x] 1.3 Открывать `PERSON` по нажатию через обработчик `onOpenPerson` — verify with `npx vitest run src/UserMenu.test.jsx`
- [x] 1.4 Добавить «Настройки сервера» только для `role=ADMIN` — verify with `npx vitest run src/UserMenu.test.jsx`

## 2. Окно настроек сервера

- [x] 2.1 Добавить `ServerSettingsDialog` с заголовком «Настройки сервера», закрытием и `open` / `onClose` — verify with `npx vitest run src/UserMenu.test.jsx`
- [x] 2.2 Открывать `ServerSettingsDialog` из `UserMenu` — verify with `npx vitest run src/UserMenu.test.jsx`

## 3. Навигация

- [x] 3.1 Передать `GoogleSearchBar.selectItem` для `PERSON` в `UserMenu.onOpenPerson` — verify with `npm test`

## 4. Verification

- [x] 4.1 `npm test`
- [x] 4.2 `npm run build`
- [x] 4.3 `npx -y @fission-ai/openspec@latest validate --all`
