# database-lifecycle Specification

## Purpose

Безопасный жизненный цикл схемы и данных: постоянная БД (прод — PostgreSQL) не должна терять данные
при перезапуске приложения.

## Requirements

### Requirement: Очистка только in-memory базы
Приложение SHALL очищать таблицы по флагу `app.db.drop.all.on.restart` только тогда, когда источник
данных — in-memory БД (H2/HSQLDB/Derby в памяти). На постоянной БД очистка SHALL игнорироваться.

#### Scenario: Постоянная БД с включённой очисткой
- **WHEN** приложение стартует с `app.db.drop.all.on.restart=true`, а `spring.datasource.url` указывает на PostgreSQL
- **THEN** таблицы не очищаются, в лог пишется предупреждение, XLS-импорт на постоянной БД с данными пропускается

#### Scenario: In-memory БД с включённой очисткой
- **WHEN** приложение стартует с `app.db.drop.all.on.restart=true` на H2 in-memory
- **THEN** все сущности удаляются перед импортом

### Requirement: Запрет разрушительного DDL на постоянной БД
Если для не-in-memory БД явно задан `spring.jpa.hibernate.ddl-auto` или
`spring.jpa.properties.hibernate.hbm2ddl.auto` со значением `create` или `create-drop`,
приложение SHALL использовать `none`.

#### Scenario: create-drop на PostgreSQL
- **WHEN** во внешнем конфиге для PostgreSQL задан `spring.jpa.hibernate.ddl-auto=create-drop`
- **THEN** Hibernate не удаляет и не пересоздаёт таблицы, а в лог пишется предупреждение

#### Scenario: Неразрушительный режим
- **WHEN** задан `spring.jpa.hibernate.ddl-auto=validate` или `none`
- **THEN** значение не изменяется

#### Scenario: In-memory база
- **WHEN** используется H2 in-memory без явного `spring.datasource.url`
- **THEN** `ddl-auto=create-drop` сохраняется для разработки и тестов
