# auth-api Specification

## Purpose

Аутентификация и авторизация пользователей API: роли, токены, управление пользователями, связь с `PERSON`.

## Requirements

### Requirement: Роли пользователей
Система SHALL поддерживать роли `READ`, `WRITE`, `ADMIN`. `READ` допускает только чтение. `WRITE` допускает чтение и редактирование (`POST`/`PUT` на `/item/...`). `ADMIN` допускает всё из `WRITE` и создание, редактирование, удаление других пользователей.

#### Scenario: Пользователь только для чтения
- **WHEN** пользователь с ролью `READ` отправляет `POST` или `PUT` на `/item/{kind}`
- **THEN** API отвечает `403`

#### Scenario: Пользователь с правом записи
- **WHEN** пользователь с ролью `WRITE` отправляет `POST` или `PUT` на `/item/{kind}`
- **THEN** API отвечает `201`/`200`, как при обычном редактировании

#### Scenario: Управление пользователями только для ADMIN
- **WHEN** пользователь с ролью не `ADMIN` обращается к `/auth/users`
- **THEN** API отвечает `403`

### Requirement: Аутентификация по токену
Все запросы к `GET/POST/PUT /item/...`, `GET /search/json` и защищённым `/auth/...` SHALL требовать аутентификации заголовком `Authorization: Bearer <token>`. `POST /auth/login` доступен без токена. `OPTIONS`-запросы для CORS не требуют аутентификации.

#### Scenario: Без токена
- **WHEN** запрос выполняется без заголовка `Authorization`
- **THEN** API отвечает `401`

#### Scenario: С неверным токеном
- **WHEN** запрос выполняется с неизвестным или просроченным токеном
- **THEN** API отвечает `401`

#### Scenario: Вход по логину и паролю
- **WHEN** клиент отправляет `POST /auth/login` с `{username, password}` корректного пользователя
- **THEN** API отвечает `200` с `{token, user}`

#### Scenario: Неверные учётные данные
- **WHEN** клиент отправляет `POST /auth/login` с неверным паролем или неизвестным логином
- **THEN** API отвечает `401`

### Requirement: Сведения о текущем пользователе
API SHALL предоставлять `GET /auth/me`, возвращающий текущего пользователя: `id`, `username`, `role`, `personId`, `createdAt`. Пароль и хэш пароля SHALL NOT возвращаться.

#### Scenario: Текущий пользователь
- **WHEN** аутентифицированный клиент запрашивает `GET /auth/me`
- **THEN** API отвечает `200` с данными пользователя без пароля

### Requirement: Редактирование себя
Любой аутентифицированный пользователь SHALL иметь возможность `PUT /auth/me` редактировать собственные `username`, `password`, `personId`. Роль при саморедактировании SHALL NOT изменяться.

#### Scenario: Смена пароля
- **WHEN** пользователь отправляет `PUT /auth/me` с непустым `password`
- **THEN** последующий `POST /auth/login` работает с новым паролем

#### Scenario: Выбор соответствующего PERSON
- **WHEN** пользователь отправляет `PUT /auth/me` с `personId` существующего человека или `null`
- **THEN** сохранённое `personId` обновляется

#### Scenario: Нельзя повысить себе роль
- **WHEN** пользователь с ролью `READ`/`WRITE` отправляет `PUT /auth/me` с `role: "ADMIN"`
- **THEN** роль пользователя не изменяется

### Requirement: Выход из системы
API SHALL предоставлять `POST /auth/logout`, инвалидирующий текущий токен.

#### Scenario: Выход
- **WHEN** аутентифицированный клиент отправляет `POST /auth/logout`, а затем запрос с тем же токеном
- **THEN** первый запрос отвечает `200`, последующий — `401`

### Requirement: Создание пользователя администратором
Пользователь с ролью `ADMIN` SHALL создавать пользователей через `POST /auth/users` с `{username, password, role, personId?}`; ответ `201`. `role` по умолчанию `READ`. `username` SHALL быть уникальным и непустым; `password` SHALL быть непустым. `personId`, если указан, SHALL ссылаться на существующего `PERSON`.

#### Scenario: Создание пользователя
- **WHEN** ADMIN отправляет `POST /auth/users` с `{username, password, role: "WRITE"}`
- **THEN** API отвечает `201`, пользователь создан с ролью `WRITE`

#### Scenario: Дублирующийся логин
- **WHEN** ADMIN создаёт пользователя с уже занятым `username`
- **THEN** API отвечает `400`

#### Scenario: Несуществующий PERSON
- **WHEN** `personId` не соответствует существующему человеку
- **THEN** API отвечает `400`

### Requirement: Список пользователей
Пользователь с ролью `ADMIN` SHALL получать список всех пользователей через `GET /auth/users` без паролей и хэшей.

#### Scenario: Список пользователей
- **WHEN** ADMIN запрашивает `GET /auth/users`
- **THEN** API отвечает `200` с массивом пользователей

### Requirement: Редактирование пользователя администратором
Пользователь с ролью `ADMIN` SHALL редактировать другого пользователя через `PUT /auth/users?id=<uuid>`, изменяя `username`, `role`, `personId` и (непустой) `password`. Пароль, если не передан или пуст, SHALL NOT изменяться. `id` SHALL NOT изменяться.

#### Scenario: Изменение роли
- **WHEN** ADMIN отправляет `PUT /auth/users?id=<uuid>` с `role: "ADMIN"`
- **THEN** API отвечает `200`, роль пользователя обновлена

#### Scenario: Неизвестный пользователь
- **WHEN** ADMIN отправляет `PUT /auth/users?id=<несуществующий uuid>`
- **THEN** API отвечает `404`

### Requirement: Удаление пользователя
Пользователь с ролью `ADMIN` SHALL удалять другого пользователя через `DELETE /auth/users?id=<uuid>`; ответ `204`. ADMIN SHALL NOT удалять самого себя. Токены удалённого пользователя SHALL перестать работать.

#### Scenario: Удаление пользователя
- **WHEN** ADMIN отправляет `DELETE /auth/users?id=<uuid другого пользователя>`
- **THEN** API отвечает `204`, пользователь удалён

#### Scenario: Удаление себя
- **WHEN** ADMIN отправляет `DELETE /auth/users?id=<свой uuid>`
- **THEN** API отвечает `400`, пользователь не удалён

#### Scenario: Неизвестный пользователь
- **WHEN** ADMIN отправляет `DELETE /auth/users?id=<несуществующий uuid>`
- **THEN** API отвечает `404`

### Requirement: Начальный администратор
При первом запуске с пустой таблицей пользователей система SHALL первым создавать пользователя `admin` с ролью `ADMIN`. Пароль SHALL задаваться свойством `app.admin.password` в `application.yaml`; по умолчанию `admin`. При последующих запусках пользователи SHALL NOT пересоздаваться.

#### Scenario: Первый запуск
- **WHEN** приложение запускается с пустой базой пользователей
- **THEN** существует пользователь `admin`/`ADMIN`, и вход `admin` + `app.admin.password` (по умолчанию `admin`) успешен

#### Scenario: Повторный запуск
- **WHEN** приложение перезапускается с непустой базой пользователей
- **THEN** существующие пользователи и пароли не изменяются

### Requirement: Хранение паролей
Пароли SHALL храниться в виде BCrypt-хэша. Пароль и хэш SHALL NOT возвращаться ни одним endpoint и не сохраняться в открытом виде.

#### Scenario: Пароль не возвращается
- **WHEN** клиент запрашивает `GET /auth/me`, `GET /auth/users` или получает ответ `POST/PUT /auth/users`
- **THEN** в JSON нет полей `password`/`passwordHash`

### Requirement: Связь пользователя с PERSON
Пользователю SHALL быть доступно поле `personId`, ссылающееся на `PERSON`, который соответствует пользователю; поле опционально (`null`). Ссылка на несуществующего `PERSON` SHALL отклоняться (`400`).

#### Scenario: Выбор PERSON
- **WHEN** пользователь (или ADMIN за него) указывает `personId` существующего человека
- **THEN** `personId` возвращается в данных пользователя

#### Scenario: Очистка PERSON
- **WHEN** `personId` передан как `null`
- **THEN** связь очищается

### Requirement: Конфигурация
Приложение SHALL использовать `application.yaml` для конфигурации; `app.admin.password` SHALL иметь значение по умолчанию `admin`. `app.db.drop.all.on.restart`, `app.cors.origins`, `import.file.xls` SHALL быть определены.

#### Scenario: application.yaml
- **WHEN** приложение стартует без внешних переопределений
- **THEN** конфигурация берётся из `application.yaml`, пароль начального admin = `admin`
