# Spec Delta

## MODIFIED Requirements

### Requirement: Общий поиск
API SHALL искать по всем типам сущностей через `GET /search/json?s=<text>` и возвращать совпадения в порядке типов: `PERSON`, `VENUE`, `COMPOSITION_TYPE`, `COMPOSITION`, `VISIT`, `PRODUCTION`.

#### Scenario: Совпадение в нескольких типах
- **WHEN** клиент запрашивает `GET /search/json?s=большой`
- **THEN** в `content` присутствуют совпадения из разных типов, сгруппированные в порядке типов

#### Scenario: Пустой запрос
- **WHEN** клиент запрашивает `GET /search/json` без параметра `s`
- **THEN** API использует пустую строку и возвращает первые элементы в пределах лимита

#### Scenario: Формат элемента
- **WHEN** поиск вернул совпадения
- **THEN** каждый элемент `content` содержит поля `id`, `fullName`, `description`, `type`, `url`

#### Scenario: Постановки
- **WHEN** поиск находит постановку
- **THEN** элемент имеет `type = PRODUCTION`, `id` постановки, ссылку `/html/production?id=`

### Requirement: Фильтрация произведений и постановок
API SHALL фильтровать произведения через `GET /item/composition/search` и постановки через `GET /item/production/search` по связанным идентификаторам и возвращать `PagedCollection`.

#### Scenario: Произведения композитора
- **WHEN** клиент запрашивает `GET /item/composition/search?composerId=<uuid>`
- **THEN** API возвращает произведения этого композитора, отсортированные по названию

#### Scenario: Постановки режиссёра
- **WHEN** клиент запрашивает `GET /item/production/search?directorId=<uuid>`
- **THEN** API возвращает постановки этого режиссёра

#### Scenario: Текстовый поиск постановок
- **WHEN** клиент запрашивает `GET /item/production/search?s=<text>`
- **THEN** API возвращает постановки, отображаемое название которых содержит `text` (регистр не важен)
