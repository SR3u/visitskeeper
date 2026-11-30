# Tasks

## 1. Backend — сущности и данные

- [x] 1.1 `Role` enum (`READ`, `WRITE`, `ADMIN`) — verify `.\mvnw.cmd test`
- [x] 1.2 `UserEntity` (`app_users`: `id`, `username`, `passwordHash`, `role`, `personId`, `createdAt`) — verify `.\mvnw.cmd test`
- [x] 1.3 `UserRepository`, `UserService` (создание, редактирование, удаление, проверка уникальности, BCrypt) — verify `.\mvnw.cmd test`
- [x] 1.4 `application.yaml` вместо `application.properties`, `app.admin.password: admin`, `app.db.drop.all.on.restart`, `app.cors.origins`, `import.file.xls` — verify `.\mvnw.cmd test`
- [x] 1.5 `AdminBootstrap`: при пустой БД первым создаётся `admin`/ADMIN с паролем из `app.admin.password` — verify `.\mvnw.cmd test`, `POST /auth/login admin/admin`

## 2. Backend — аутентификация и авторизация

- [x] 2.1 `AuthService`: `POST /auth/login`, токены Bearer, `POST /auth/logout`, `GET /auth/me`, `PUT /auth/me` — verify `.\mvnw.cmd test`
- [x] 2.2 `AuthFilter`: `401` без валидного токена; `403` для `READ` на `POST/PUT /item/...`; ADMIN для `/auth/users/**`; CORS `OPTIONS` пропускаются — verify `.\mvnw.cmd test`
- [x] 2.3 `AuthController` `/auth/users` (GET/POST/PUT/DELETE) для ADMIN; запрет удаления себя; `404` на неизвестный `id`; `400` на дубликат `username` / несуществующий `personId` — verify `.\mvnw.cmd test`
- [x] 2.4 Выбор `personId` (соответствующего `PERSON`) при саморедактировании и админ-редактировании; `null` очищает — verify `.\mvnw.cmd test`
- [x] 2.5 Пароли хэшируются BCrypt, не возвращаются API — verify `.\mvnw.cmd test`
- [x] 2.6 `POST/PUT /item/...` требуют роль `WRITE`/`ADMIN` — verify `.\mvnw.cmd test`

## 3. OpenAPI

- [x] 3.1 `backend/openspec.yaml`: `securitySchemes` bearer, `security`, `/auth/*`, `Role`, `UserInfo`, `UserWrite`, `LoginRequest`, `LoginResponse`, `401`/`403` — verify `npx -y @fission-ai/openspec@latest validate --all`
- [x] 3.2 `npx -y @fission-ai/openspec@latest validate --all` — verify output

## 4. Тесты

- [x] 4.1 `EntityWriteApiTests` аутентифицируется как `admin` (Bearer-токен через `POST /auth/login`) — verify `.\mvnw.cmd test`
- [x] 4.2 Тесты авторизации: `401` без токена, `403` для `READ`, admin-управление пользователями, начальный admin — verify `.\mvnw.cmd test`

## 5. Archive

- [x] 5.1 `npx -y @fission-ai/openspec@latest archive user-auth` / перемещение в `openspec/changes/archive/2026-11-30-user-auth`
