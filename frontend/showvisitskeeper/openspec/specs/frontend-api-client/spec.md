# frontend-api-client Specification

## Purpose

HTTP-клиентская обёртка фронтенда: базовый URL, эндпоинты backend API и обработка ответов списков и отдельных сущностей.

## Requirements

### Requirement: Базовый URL клиента
Клиент SHALL читать базовый URL бэкенда из переменной окружения `VITE_BACKEND_BASE_URL` и использовать его как префикс всех API-запросов.

#### Scenario: Настройка через переменную окружения
- **WHEN** фронтенд запущен или собран с `VITE_BACKEND_BASE_URL=http://localhost:8080`
- **THEN** запросы к `/search/json` и `/item/{type}` выполняются против `http://localhost:8080`

#### Scenario: Отсутствие переменной окружения
- **WHEN** переменная окружения не задана
- **THEN** базовый URL равен пустой строке и запросы выполняются относительно origin приложения

### Requirement: Запрос сущности
Клиент SHALL запрашивать сущность через `GET /item/{kind}?id=<uuid>`, где `kind` — тип в нижнем регистре.

#### Scenario: Запрос человека
- **WHEN** клиент запрашивает человека по идентификатору
- **THEN** выполняется GET `/item/person?id=<uuid>`

#### Scenario: Запрос по умолчанию
- **WHEN** тип сущности не передан
- **THEN** тип считается равным `person`

### Requirement: Запросы списков и сущностей
Клиент SHALL запрашивать списки через `GET /search/json?s=<text>&page=<page>&pageSize=<size>` и через `GET /item/{kind}/search?<filters>`, а отдельные сущности — через `GET /item/{kind}?id=<uuid>`. Клиент SHALL передавать опциональный `excludeId` в `/search/json`, чтобы сервер исключил сущность из результатов до пагинации.

#### Scenario: Глобальный поиск
- **WHEN** клиент выполняет поиск
- **THEN** запрос содержит параметры `s`, `page` и `pageSize`, а ответ содержит `pages` и `content`

#### Scenario: Отфильтрованный список
- **WHEN** клиент запрашивает список с фильтрами, например `GET /item/visit/search?venueId=<uuid>`
- **THEN** ответ содержит `pages` и `content` с элементами, удовлетворяющими фильтру

#### Scenario: Поиск с исключением сущности
- **WHEN** клиент выполняет поиск с `excludeId`
- **THEN** запрос к `/search/json` содержит параметр `excludeId`, а полученный `content` используется без локальной фильтрации по этому идентификатору

### Requirement: Формат ответа
Ответы с элементами SHALL иметь вид `{ "pages": { "pages": <число>, "items": <число>, "page": <номер> }, "content": [ ... ] }`.

#### Scenario: Ответ списка
- **WHEN** клиент получает ответ поиска
- **THEN** данные доступны через `content`, а общее количество элементов — через `pages.items`

#### Scenario: Пустой результат
- **WHEN** совпадений нет
- **THEN** `content` равен пустому массиву, а `pages.items` равен нулю

### Requirement: Сохранение сущности
Клиент SHALL создавать сущности через `POST /item/{kind}` и обновлять существующие через `PUT /item/{kind}?id=<uuid>` с JSON-телом.

#### Scenario: Создание сущности
- **WHEN** клиент сохраняет новую сущность
- **THEN** выполняется `POST /item/{kind}` с полями сущности

#### Scenario: Обновление сущности
- **WHEN** клиент сохраняет изменения существующей сущности
- **THEN** выполняется `PUT /item/{kind}?id=<uuid>` с полями сущности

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

### Requirement: Удаление сущности через API-клиент
Клиент SHALL удалять сущность запросом `DELETE /item/{kind}?id=<uuid>` с заголовком авторизации и SHALL сообщать об ошибке, если сервер вернул неуспешный статус.

#### Scenario: Успешное удаление
- **WHEN** клиент вызывает удаление сущности с существующим идентификатором
- **THEN** выполняется `DELETE /item/{kind}?id=<uuid>` и промис завершается успешно

#### Scenario: Ошибка сервера
- **WHEN** сервер отвечает `403` или `404` на запрос удаления
- **THEN** промис отклоняется с сообщением об ошибке

### Requirement: Код подтверждения удаления
Клиент SHALL вычислять код подтверждения как последние 6 символов UUID без дефисов, приведённые к нижнему регистру.

#### Scenario: Вычисление кода
- **WHEN** идентификатор сущности равен `11111111-2222-3333-4444-555566667777`
- **THEN** код подтверждения равен `667777`

### Requirement: Слияние сущностей через API
Клиент SHALL предоставлять `mergeItem(itemType, keepId, removeId, item)`, вызывающую `POST /item/{kind}/merge?keepId=<uuid>&removeId=<uuid>` с JSON-телом схемы `*Write`, и возвращающую JSON оставшейся сущности; при ошибке ответа SHALL выбрасываться ошибка.

#### Scenario: Успешное слияние
- **WHEN** `mergeItem` вызвана с `kind`, `keepId`, `removeId`, `payload`
- **THEN** выполняется `POST` на `/item/{kind}/merge` с `keepId` и `removeId` в query и `payload` в теле

#### Scenario: Ошибка сервера
- **WHEN** ответ `res.ok === false`
- **THEN** выбрасывается `Error` с сообщением из тела ответа (`message`/`error`) или сообщением по умолчанию
