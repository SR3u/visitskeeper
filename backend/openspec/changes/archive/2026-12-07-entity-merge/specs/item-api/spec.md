# Spec Delta

## ADDED Requirements

### Requirement: Слияние двух сущностей
API SHALL объединять две сущности одного типа по `POST /item/{kind}/merge?keepId=<uuid>&removeId=<uuid>`, где `kind` — одно из `person`, `composition`, `composition_type`, `production`, `venue`, `visit`, и возвращать `200` с JSON оставшейся сущности.

#### Scenario: Слияние личностей
- **WHEN** клиент отправляет `POST /item/person/merge` с `keepId`, `removeId` и телом `PersonWrite`
- **THEN** сущность `keepId` сохраняется с переданными полями, сущность `removeId` удалена

#### Scenario: Перенос ссылок
- **WHEN** слияние выполнено для сущности `removeId`, на которую ссылаются другие сущности
- **THEN** все ссылки на `removeId` заменены на `keepId`, а `GET /item/{kind}?id=<removeId>` отвечает `404`

#### Scenario: Ссылки на человека
- **WHEN** при слиянии `person` удаляемый id был указан дирижёром, посетителем, исполнителем, режиссёром, композитором или связанным person пользователя
- **THEN** ссылки указывают на `keepId`, дубликаты в списках не создаются

#### Scenario: Ссылки на площадку
- **WHEN** при слиянии `venue` удаляемый id был указан у визита
- **THEN** `venueId` визита указывает на `keepId`

#### Scenario: Ссылки на тип произведения
- **WHEN** при слиянии `composition_type` удаляемый id был указан у произведения
- **THEN** `typeId` произведения указывает на `keepId`

#### Scenario: Ссылки на произведение
- **WHEN** при слиянии `composition` удаляемый id был указан у постановки
- **THEN** `compositionId` постановки указывает на `keepId`

#### Scenario: Ссылки на постановку
- **WHEN** при слиянии `production` удаляемый id был в списке постановок визита
- **THEN** в `productionIds` визита вместо `removeId` присутствует `keepId`; если `keepId` уже был, `removeId` удалён без дубля

### Requirement: Валидация слияния
API SHALL отвечать `400`, если `keepId`/`removeId` отсутствуют, некорректны или `keepId == removeId`; `404`, если `keepId` или `removeId` не найдены.

#### Scenario: Совпадающие идентификаторы
- **WHEN** `keepId` равен `removeId`
- **THEN** API отвечает `400`, данные не изменены

#### Scenario: Неизвестный идентификатор
- **WHEN** `keepId` или `removeId` не существует
- **THEN** API отвечает `404`, данные не изменены
