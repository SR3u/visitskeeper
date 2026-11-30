# item-api Specification

## Purpose

Read-only HTTP-эндпоинты, которые возвращают полное представление одной сущности по её UUID.

## Requirements

### Requirement: Детали сущности по идентификатору
API SHALL возвращать JSON-представление сущности по `GET /item/{kind}?id=<uuid>`, где `kind` — одно из `person`, `composition`, `composition_type`, `production`, `venue`, `visit`.

#### Scenario: Существующая сущность
- **WHEN** клиент запрашивает `GET /item/person?id=<существующий uuid>`
- **THEN** API отвечает `200` и JSON с полями `id`, `shortName`, `type`, `createdAt`, `fullName`, `avatarUrl`

#### Scenario: Неизвестный идентификатор
- **WHEN** клиент запрашивает сущность с UUID, которого нет в базе
- **THEN** API отвечает `404`

#### Scenario: Идентификатор не передан
- **WHEN** клиент запрашивает `GET /item/visit` без параметра `id`
- **THEN** API отвечает `400`

### Requirement: Дискриминатор типа
Каждый ответ деталей SHALL содержать поле `_type` со значением типа сущности: `person`, `composition`, `composition_type`, `production`, `venue` или `visit`.

#### Scenario: Тип в ответе
- **WHEN** клиент запрашивает `GET /item/venue?id=<uuid>`
- **THEN** в JSON присутствует `"_type": "venue"`

#### Scenario: Тип произведения
- **WHEN** клиент запрашивает `GET /item/composition?id=<uuid>`
- **THEN** в JSON присутствует `"_type": "composition"`

### Requirement: Раскрытие связанных объектов
Ответы деталей SHALL дополнять сохранённые UUID-ссылки вложенными объектами и массивами; отсутствующая ссылка сериализуется как `null`, пустой список — как `[]`.

#### Scenario: Посещение со связями
- **WHEN** клиент запрашивает `GET /item/visit?id=<uuid>`
- **THEN** в ответе есть объект `venue`, объект `conductor`, массивы `productions`, `attendees` и `artists`

#### Scenario: Ссылка отсутствует
- **WHEN** у посещения не указан дирижёр
- **THEN** поле `conductor` в ответе равно `null`

#### Scenario: Постановка с произведением и режиссёрами
- **WHEN** клиент запрашивает `GET /item/production?id=<uuid>`
- **THEN** в ответе есть объект `composition` и массив `directors`

#### Scenario: Произведение с авторами и типом
- **WHEN** клиент запрашивает `GET /item/composition?id=<uuid>`
- **THEN** в ответе есть массив `composers` и объект `type`
