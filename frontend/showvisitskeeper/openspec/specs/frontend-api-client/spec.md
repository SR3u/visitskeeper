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
Клиент SHALL запрашивать списки через `GET /search/json?s=<text>&page=<page>&pageSize=<size>` и через `GET /item/{kind}/search?<filters>`, а отдельные сущности — через `GET /item/{kind}?id=<uuid>`.

#### Scenario: Глобальный поиск
- **WHEN** клиент выполняет поиск
- **THEN** запрос содержит параметры `s`, `page` и `pageSize`, а ответ содержит `pages` и `content`

#### Scenario: Отфильтрованный список
- **WHEN** клиент запрашивает список с фильтрами, например `GET /item/visit/search?venueId=<uuid>`
- **THEN** ответ содержит `pages` и `content` с элементами, удовлетворяющими фильтру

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
