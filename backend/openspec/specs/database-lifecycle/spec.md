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

### Requirement: Запрет XLS-импорта на постоянной БД с данными
Приложение SHALL пропускать XLS-импорт при старте, если база данных не является in-memory и уже содержит данные.
Импорт на постоянную БД с данными SHALL быть запрещён даже при изменении XLS-файла или явном включении очистки.

#### Scenario: Постоянная БД с данными
- **WHEN** приложение стартует на постоянной БД, в которой уже есть данные
- **THEN** XLS-импорт пропускается, данные в базе не изменяются

#### Scenario: Постоянная БД с данными и изменённый XLS
- **WHEN** приложение стартует на постоянной БД с данными, а XLS-файл изменился
- **THEN** XLS-импорт пропускается, изменения в базе не перезаписываются

#### Scenario: Постоянная БД с данными и app.db.drop.all.on.restart=true
- **WHEN** приложение стартует с `app.db.drop.all.on.restart=true` на постоянной БД с данными
- **THEN** XLS-импорт пропускается, очистка не выполняется, в лог пишется предупреждение

#### Scenario: Постоянная БД с данными, но не удалось проверить количество строк
- **WHEN** приложение стартует на постоянной БД, но не удалось проверить наличие данных
- **THEN** XLS-импорт пропускается с предупреждением, Set `app.db.import.on.startup=never` для импорта вручную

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

### Requirement: Явное отключение XLS-импорта
Приложение SHALL позволять явно отключать XLS-импорт при старте через свойство `app.db.import.on.startup`.

#### Scenario: Отключение импорта
- **WHEN** свойство `app.db.import.on.startup` установлено в `never`
- **THEN** XLS-импорт пропускается на любых типах баз данных

#### Scenario: Автоматический режим (по умолчанию)
- **WHEN** свойство `app.db.import.on.startup` не задано или установлено в `auto`
- **THEN** XLS-импорт выполняется в соответствии с правилами очистки и наличия данных
