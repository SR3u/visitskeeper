# Spec Delta

## MODIFIED Requirements

### Requirement: Принудительная очистка перед импортом
Если свойство `app.db.drop.all.on.restart` равно `true` и источник данных — in-memory БД, приложение SHALL очищать все таблицы перед импортом, даже если файл не изменился. На постоянной БД (PostgreSQL) очистка SHALL игнорироваться.

#### Scenario: Очистка включена
- **WHEN** приложение стартует с `app.db.drop.all.on.restart=true` на in-memory БД
- **THEN** все сущности удаляются, после чего файл импортируется заново

#### Scenario: Очистка на постоянной БД
- **WHEN** приложение стартует с `app.db.drop.all.on.restart=true`, а источник данных — PostgreSQL
- **THEN** данные сохраняются, очистка не выполняется, в лог пишется предупреждение
