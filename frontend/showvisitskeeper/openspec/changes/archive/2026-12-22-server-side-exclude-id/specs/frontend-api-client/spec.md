# Spec Delta

## MODIFIED Requirements

### Requirement: Запросы списков и сущностей

Клиент SHALL запрашивать списки через `GET /search/json?s=<text>&page=<page>&pageSize=<size>` и через `GET /item/{kind}/search?<filters>`, а отдельные сущности — через `GET /item/{kind}?id=<uuid>`. Клиент SHALL передавать опциональный `excludeId` в `/search/json`, чтобы сервер исключил сущность из результатов до пагинации.

#### Scenario: Глобальный поиск
- **WHEN** клиент выполняет поиск
- **THEN** запрос содержит параметры `s`, `page` и `pageSize`, а ответ содержит `pages` и `content`

#### Scenario: Отфильтрованный список
- **WHEN** клиент запрашивает список с фильтрами, например `GET /item/visit/search?venueId=<uuid>`
- **THEN** ответ содержит `pages` и `content` с элементами, удовлетворяющими фильтру

#### Scenario: Поиск с исключением сущности
- **WHEN** клиент выполняет поиск с `excludeId`
- **THEN** запрос к `/search/json` содержит параметр `excludeId`, а полученный `content` используется без локальной фильтрации по этому идентификатору
