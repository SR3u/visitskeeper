# Tasks

## 1. Auth API client

- [x] 1.1 `auth.js`: `getToken/setToken/clearToken`, `login`, `logout`, `fetchMe`, `updateMe`, user management (`fetchUsers/createUser/updateUser/deleteUser`) — verify `npm test`
- [x] 1.2 `util.js`: все запросы через `apiFetch` с `Authorization: Bearer`, `401` очищает токен и событие — verify `npm test`

## 2. Auth context и вход

- [x] 2.1 `AuthContext.jsx` (`AuthProvider`, `useAuth`, `isAdmin`, `canWrite`) — verify `npm test`
- [x] 2.2 `LoginView.jsx`; `App.jsx` показывает вход без пользователя — verify `npm test`, `npm run build`

## 3. Меню пользователя

- [x] 3.1 `UserMenu.jsx` справа сверху: редактирование себя; ADMIN: создание/редактирование пользователей; выход — verify `npm test`, `npm run build`
- [x] 3.2 `UserEditDialog.jsx`: username, password, роль (кроме себя), выбор `PERSON` (`personId`) — verify `npm test`, `npm run build`
- [x] 3.3 `UsersAdminDialog.jsx`: список, создание, редактирование, удаление пользователей — verify `npm test`, `npm run build`

## 4. Роли в UI

- [x] 4.1 `ItemTypeMenu` (<+>) только для `WRITE`/`ADMIN` — verify `npm test`
- [x] 4.2 кнопки редактирования элементов только для `WRITE`/`ADMIN` — verify `npm test`, `npm run build`

## 5. Проверка

- [x] 5.1 `npm test` и `npm run build` — verify outputs
- [x] 5.2 `npx -y @fission-ai/openspec@latest validate --all` — verify output

## 6. Archive

- [x] 6.1 `npx -y @fission-ai/openspec@latest archive user-auth` / перемещение в `openspec/changes/archive/2026-11-30-user-auth`
