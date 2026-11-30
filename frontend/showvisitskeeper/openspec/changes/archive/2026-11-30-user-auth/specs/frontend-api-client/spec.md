# Spec Delta

## ADDED Requirements

### Requirement: Авторизация запросов
Все API-запросы SHALL получать заголовок `Authorization: Bearer <token>`, если токен сохранён. Ответ `401` SHALL очищать токен и инициировать показ экрана входа.

#### Scenario: Заголовок Authorization
- **WHEN** выполняется любой запрос к backend при наличии сохранённого токена
- **THEN** отправляется заголовок `Authorization: Bearer <token>`

#### Scenario: Ответ 401
- **WHEN** backend отвечает `401`
- **THEN** токен удаляется, показывается экран входа

### Requirement: Auth API
Клиент SHALL поддерживать `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `PUT /auth/me`, `GET /auth/users`, `POST /auth/users`, `PUT /auth/users?id=`, `DELETE /auth/users?id=` с JSON camelCase; пользователь содержит `id`, `username`, `role`, `personId`, `createdAt`, без пароля.

#### Scenario: Вход
- **WHEN** выполняется `POST /auth/login` с `{username, password}`
- **THEN** возвращаются `{token, user}`

#### Scenario: Управление пользователями
- **WHEN** ADMIN выполняет запросы `/auth/users`
- **THEN** пользователи создаются, обновляются, удаляются и перечисляются без паролей
