# Spec Delta

## ADDED Requirements

### Requirement: Сохранение сущности
Клиент SHALL создавать сущности через `POST /item/{kind}` и обновлять существующие через `PUT /item/{kind}?id=<uuid>` с JSON-телом.

#### Scenario: Создание сущности
- **WHEN** клиент сохраняет новую сущность
- **THEN** выполняется `POST /item/{kind}` с полями сущности

#### Scenario: Обновление сущности
- **WHEN** клиент сохраняет изменения существующей сущности
- **THEN** выполняется `PUT /item/{kind}?id=<uuid>` с полями сущности
