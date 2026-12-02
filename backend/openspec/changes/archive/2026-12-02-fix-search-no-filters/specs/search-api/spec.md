# Spec Delta

## MODIFIED Requirements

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
