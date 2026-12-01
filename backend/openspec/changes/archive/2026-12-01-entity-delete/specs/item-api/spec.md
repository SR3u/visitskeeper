# Spec Delta

## ADDED Requirements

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
