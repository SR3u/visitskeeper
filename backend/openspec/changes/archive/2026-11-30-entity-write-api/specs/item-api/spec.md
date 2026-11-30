# Spec Delta

## ADDED Requirements

### Requirement: Создание сущности
API SHALL создавать сущность по `POST /item/{kind}` с JSON-телом, где `kind` — одно из `person`, `composition`, `composition_type`, `production`, `venue`, `visit`, и возвращать `201` с JSON созданной сущности, содержащей `_type` и сгенерированный `id`.

#### Scenario: Создание человека
- **WHEN** клиент отправляет `POST /item/person` с `{type, shortName, fullName, avatarUrl}`
- **THEN** API отвечает `201` и JSON человека с `_type = person`, `id`, `shortName`, `type`

#### Scenario: Создание посещения со связями
- **WHEN** клиент отправляет `POST /item/visit` с `date`, `venueId`, `conductorId`, `productionIds`, `attendeeIds`, `artistIds`, `ticketPrice`, `notes`
- **THEN** API отвечает `201`, созданное посещение сохраняет ссылки на вложенные сущности по UUID

#### Scenario: Неверный запрос
- **WHEN** клиент отправляет тело, не соответствующее схеме `*Write`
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
