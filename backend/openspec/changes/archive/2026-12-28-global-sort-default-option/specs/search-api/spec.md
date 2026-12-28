# Spec Delta

## ADDED Requirements

### Requirement: Псевдополе default в sortBy
`sortBy` SHALL поддерживать псевдополе `default`, которое для типа `VISIT` заменяется на `date`, а для остальных типов — на `name`. Направление (`asc`/`desc`) и позиция критерия среди остальных критериев MUST сохраняться; порядок групп типов в `/search/json` MUST не меняться.

#### Scenario: Сортировка по умолчанию с явным направлением
- **WHEN** клиент запрашивает `GET /search/json?item_types_order=PERSON&item_types_order=VISIT&sortBy=default:desc`
- **THEN** люди отсортированы по имени по убыванию, визиты — по дате по убыванию, группы типов идут в заданном порядке `PERSON`, затем `VISIT`

#### Scenario: Комбинация с другими критериями
- **WHEN** клиент запрашивает `GET /search/json?sortBy=default:asc,type:desc`
- **THEN** `default` заменяется на `date` для визитов и на `name` для остальных типов, после чего применяется `type:desc`
