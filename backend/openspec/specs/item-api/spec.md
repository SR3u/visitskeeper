# item-api Specification

## Purpose

HTTP-эндпоинты для чтения полного представления сущности по её UUID, а также для создания и обновления сущностей.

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

### Requirement: Создание сущности
API SHALL создавать сущность по `POST /item/{kind}` с JSON-телом, где `kind` — одно из `person`, `composition`, `composition_type`, `production`, `venue`, `visit`, и возвращать `201` с JSON созданной сущности, содержащей `_type` и сгенерированный `id`.

#### Scenario: Создание человека
- **WHEN** клиент отправляет `POST /item/person` с `{type, shortName, fullName, avatarUrl}`
- **THEN** API отвечает `201` и JSON человека с `_type = person`, `id`, `shortName`, `type`

#### Scenario: Создание посещения со связями
- **WHEN** клиент отправляет `POST /item/visit` с `date`, `venueId`, `conductorId`, `productionIds`, `attendeeIds`, `artistIds`, `ticketPrice`, `notes`
- **THEN** API отвечает `201`, созданное посещение сохраняет ссылки на вложенные сущности по UUID

#### Scenario: Неверный запрос
- **WHEN** клиент отправляет тело, которое не является валидным JSON или не соответствует типам полей схемы `*Write`
- **THEN** API отвечает `400`

### Requirement: Обновление сущности
API SHALL обновлять сущность по `PUT /item/{kind}?id=<uuid>` с JSON-телом аналогичной схемы `*Write`, заменяя все изменяемые поля переданными значениями, и возвращать `200` с JSON обновлённой сущности.

#### Scenario: Обновление существующей сущности
- **WHEN** клиент отправляет `PUT /item/venue?id=<uuid>` с `{shortName, fullName, avatarUrl}`
- **THEN** API отвечает `200` и JSON обновлённой площадки с тем же `id`

#### Scenario: Обновление вложенных ссылок
- **WHEN** клиент обновляет постановку с `compositionId` и `directorIds`
- **THEN** ссылки на вложенные сущности сохраняются как UUID, `directorIds` заменяется переданным множеством

#### Scenario: Обновление отсутствующей сущности
- **WHEN** клиент отправляет `PUT /item/{kind}?id=<неизвестный uuid>`
- **THEN** API отвечает `404`

### Requirement: Удаление сущности
API SHALL удалять сущность по `DELETE /item/{kind}?id=<uuid>`, где `kind` — одно из `person`, `composition`, `composition_type`, `production`, `venue`, `visit`. Перед удалением API SHALL очищать ссылки на удаляемую сущность в других сущностях.

#### Scenario: Успешное удаление
- **WHEN** клиент отправляет `DELETE /item/person?id=<существующий uuid>`
- **THEN** API отвечает `204` без тела ответа, а последующий `GET /item/person?id=<тот же uuid>` отвечает `404`

#### Scenario: Неизвестный идентификатор
- **WHEN** клиент удаляет сущность с UUID, которого нет в базе
- **THEN** API отвечает `404`

#### Scenario: Идентификатор не передан
- **WHEN** клиент отправляет `DELETE /item/visit` без параметра `id`
- **THEN** API отвечает `400`

#### Scenario: Очистка ссылок на человека
- **WHEN** человек удалён, а он был указан дирижёром, посетителем или исполнителем визита
- **THEN** визит остаётся доступным, поле `conductorId` равно `null`, а удалённый UUID отсутствует в `attendeeIds` и `artistIds`

#### Scenario: Очистка ссылок на тип произведения
- **WHEN** тип произведения удалён, а он был указан у произведения
- **THEN** произведение остаётся доступным, а его `typeId` и `type` равны `null`

### Requirement: Нормализация пустых строк
При создании и обновлении сущности API SHALL сохранять пустую строку и строку только из пробелов как `null` во всех текстовых полях. Непустые строки SHALL сохраняться без изменений.

#### Scenario: Создание с пустыми строками
- **WHEN** клиент создаёт человека с `shortName: ""`, `fullName: "   "` и `avatarUrl: ""`
- **THEN** API отвечает `201`, а в сохранённой сущности `shortName`, `fullName` и `avatarUrl` равны `null`

#### Scenario: Обновление с пустыми строками
- **WHEN** клиент обновляет площадку, передавая пустые строки в текстовых полях
- **THEN** API отвечает `200`, а соответствующие поля становятся `null`

#### Scenario: Непустые строки
- **WHEN** клиент передаёт непустую строку
- **THEN** значение сохраняется без изменений
