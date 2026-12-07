# Spec Delta

## ADDED Requirements

### Requirement: Слияние сущностей через API
Клиент SHALL предоставлять `mergeItem(itemType, keepId, removeId, item)`, вызывающую `POST /item/{kind}/merge?keepId=<uuid>&removeId=<uuid>` с JSON-телом схемы `*Write`, и возвращающую JSON оставшейся сущности; при ошибке ответа SHALL выбрасываться ошибка.

#### Scenario: Успешное слияние
- **WHEN** `mergeItem` вызвана с `kind`, `keepId`, `removeId`, `payload`
- **THEN** выполняется `POST` на `/item/{kind}/merge` с `keepId` и `removeId` в query и `payload` в теле

#### Scenario: Ошибка сервера
- **WHEN** ответ `res.ok === false`
- **THEN** выбрасывается `Error` с сообщением из тела ответа (`message`/`error`) или сообщением по умолчанию
