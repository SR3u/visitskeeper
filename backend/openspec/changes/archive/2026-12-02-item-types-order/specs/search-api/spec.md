# Spec Delta

## MODIFIED Requirements

### Requirement: Общий поиск
API SHALL искать по всем типам сущностей через `GET /search/json?s=<text>` и возвращать совпадения в порядке типов: `PERSON`, `VENUE`, `COMPOSITION_TYPE`, `COMPOSITION`, `VISIT`, `PRODUCTION`. Поисковая строка `s` SHALL обрезаться по краям (trim) и сравниваться без учёта регистра; пустая строка после обрезки равна пустой строке. API SHALL принимать опциональный `item_types_order` (список `EntityType`), задающий, какие типы искать и их порядок выдачи.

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

#### Scenario: Обрезка пробелов и регистр
- **WHEN** клиент запрашивает `GET /search/json?s=%20БОЛЬШОЙ%20` (пробелы по краям, верхний регистр)
- **THEN** API обрезает пробелы по краям, приводит строку к нижнему регистру и находит те же совпадения, что и `s=большой`

#### Scenario: Нечувствительность к регистру данных
- **WHEN** совпадающее поле в БД хранится с произвольным регистром
- **THEN** API находит совпадение независимо от регистра хранимого значения и регистра `s`

#### Scenario: item_types_order — набор и порядок типов
- **WHEN** клиент запрашивает `GET /search/json?s=x&item_types_order=PRODUCTION&item_types_order=PERSON`
- **THEN** API ищет только `PRODUCTION` и `PERSON` и выдаёт сначала `PRODUCTION`, затем `PERSON`; `pages.items` считается только по этим типам

#### Scenario: item_types_order null или пустой
- **WHEN** клиент не передаёт `item_types_order` или передаёт пустой список
- **THEN** API использует дефолт `PERSON`, `VENUE`, `COMPOSITION_TYPE`, `COMPOSITION`, `VISIT`, `PRODUCTION` из `Query`


