# Proposal

## Why

Сейчас API не требует аутентификации, любой пользователь может читать и изменять данные.
Нужна авторизация с ролями, чтобы разделить доступ на чтение, редактирование и администрирование пользователей.

## What Changes

- **BREAKING**: все запросы к `GET/POST/PUT /item/...`, `GET /search/json` и защищённым `/auth/...`
  SHALL требовать аутентификации; неаутентифицированные запросы получают `401`.
- Новая сущность `User` (таблица `app_users`): `id`, `username`, `passwordHash`, `role`, `personId`, `createdAt`.
- Роли пользователей:
  - `READ` — только чтение;
  - `WRITE` — чтение и редактирование (`POST`/`PUT` на `/item/...`);
  - `ADMIN` — WRITE + создание, редактирование и удаление других пользователей.
- Новый endpoint `POST /auth/login` возвращает токен Bearer; аутентификация заголовком `Authorization: Bearer <token>`.
- `GET /auth/me`, `PUT /auth/me`, `POST /auth/logout`.
- Управление пользователями (только ADMIN): `GET /auth/users`, `POST /auth/users`, `PUT /auth/users?id=`, `DELETE /auth/users?id=`.
- Пользователю доступно указание `personId` (соответствующего `PERSON`); выбор доступен при редактировании себя.
- Первым создаётся пользователь `admin` с ролью `ADMIN`; пароль задаётся `app.admin.password`
  в `application.yaml`, по умолчанию `admin`.
- Пароли хранятся в виде BCrypt-хэша и никогда не возвращаются API.
- Переход с `application.properties` на `application.yaml`.
- `POST/PUT /item/...` теперь требуют роль `WRITE` или `ADMIN`; `READ` получает `403`.
- OpenAPI-спецификация `backend/openspec.yaml` дополнена схемой безопасности и endpoints `/auth`.

## Capabilities

### New Capabilities

- `auth-api`: аутентификация, роли, токены, управление пользователями, связь пользователя с `PERSON`.

### Modified Capabilities

- `item-api`: создание и обновление элементов требуют аутентифицированного пользователя с ролью `WRITE`/`ADMIN`; чтение — любого аутентифицированного пользователя.

## Impact

- Backend: новый `sr3u.showvisitskeeper.entities.UserEntity`, `Role`, `UserRepository`, `UserService`, `AuthService`,
  `AuthFilter`, `AuthController`, `AdminBootstrap`, BCrypt; `application.yaml` вместо `application.properties`.
- OpenAPI: `backend/openspec.yaml`.
- Тесты `EntityWriteApiTests` аутентифицируются как `admin`.
