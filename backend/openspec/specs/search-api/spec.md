# search-api Specification

## Purpose

Поиск по всем сущностям трекера и фильтрация посещений, произведений и постановок по связанным идентификаторам.

## Requirements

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

### Requirement: Постраничный режим общего поиска
При передаче `page` API SHALL возвращать страницу размера `pageSize` и объект `pages`; если `pageSize` не передан или равен `0`, используется размер страницы `25`, а `page` по умолчанию равен `0`.

#### Scenario: Первая страница
- **WHEN** клиент запрашивает `GET /search/json?s=театр&page=0`
- **THEN** API возвращает не более 25 элементов и `pages.items` с общим числом совпадений

#### Scenario: Страница за пределами результата
- **WHEN** клиент запрашивает страницу, номер которой больше числа страниц
- **THEN** API возвращает `200` и пустой массив `content`

### Requirement: Потоковый режим общего поиска
При передаче `skip` и `limit` API SHALL возвращать окно результатов без объекта `pages`; без параметров пагинации применяются `skip=0` и `limit=100`.

#### Scenario: Окно результатов
- **WHEN** клиент запрашивает `GET /search/json?s=театр&skip=10&limit=5`
- **THEN** API возвращает до 5 элементов начиная с 11-го совпадения и `pages` равно `null`

#### Scenario: Параметры не переданы
- **WHEN** клиент запрашивает `GET /search/json?s=театр`
- **THEN** API возвращает до 100 элементов и `pages` равно `null`

### Requirement: Фильтрация посещений
API SHALL фильтровать посещения через `GET /item/visit/search` по `id`, `venueId`, `directorId`, `conductorId`, `artistId`, `attendeeId`, `composerId`, `compositionId`, `compositionTypeId` и `productionId`, объединяя совпадения по всем переданным фильтрам.

#### Scenario: Посещения площадки
- **WHEN** клиент запрашивает `GET /item/visit/search?venueId=<uuid>`
- **THEN** API возвращает посещения этой площадки, отсортированные по дате

#### Scenario: Посещения по произведению
- **WHEN** клиент запрашивает `GET /item/visit/search?compositionId=<uuid>`
- **THEN** API возвращает посещения, в постановках которых есть это произведение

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

#### Scenario: Без фильтров возвращаются все
- **WHEN** клиент запрашивает `GET /item/production/search` или `GET /item/composition/search` без фильтров по связанным идентификаторам (для постановок допустим `s`)
- **THEN** API возвращает все постановки/произведения (для постановок затем применяется `s`), отсортированные, с пагинацией `PagedCollection`

### Requirement: Формат ответа с пагинацией
Ответы поиска с пагинацией SHALL иметь вид `{ "pages": { "pages": <число>, "items": <число>, "page": <номер> }, "content": [ ... ] }`.

#### Scenario: Структура ответа
- **WHEN** клиент запрашивает `GET /item/composition/search?page=0&pageSize=10`
- **THEN** ответ содержит объект `pages` с полями `pages`, `items`, `page` и массив `content`

#### Scenario: Без параметров пагинации
- **WHEN** клиент запрашивает `GET /item/visit/search?venueId=<uuid>` без `page` и `pageSize`
- **THEN** API возвращает все совпадения, `pages.pages` равно `1`, `pages.items` равно числу совпадений
