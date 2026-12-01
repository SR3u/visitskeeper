# Proposal

## Why

Прод работает на PostgreSQL, и данные должны переживать перезапуск. Сейчас код ничем не мешает
двум сценариям потери данных:

- `app.db.drop.all.on.restart=true` во внешнем конфиге (`/media/config/application.properties`)
  удаляет все сущности перед импортом XLS;
- явный `spring.jpa.hibernate.ddl-auto=create|create-drop` во внешнем конфиге заставляет Hibernate
  удалить и пересоздать схему при старте.

Дополнительно VK-ссылки на аватары бывают длиннее 255 символов (в реальном запросе — 294),
а `avatar_url` создавался как `VARCHAR(255)`, из-за чего `PUT /item/person` падал с
`DataIntegrityViolationException`.

## What Changes

- Очистка таблиц по `app.db.drop.all.on.restart` выполняется только для in-memory БД
  (H2/HSQLDB/Derby в памяти); на постоянной БД флаг игнорируется с предупреждением в логе.
- Для не-in-memory БД разрушительный `ddl-auto` (`create`, `create-drop`), заданный явно,
  принудительно заменяется на `none` до создания `EntityManagerFactory`.
- `avatar_url` расширен до `varchar(8192)` во всех сущностях; добавлена идемпотентная
  SQL-миграция для прод-PostgreSQL.
- README описывает прод-режим и порядок применения миграций.

## Capabilities

### New Capabilities

- `database-lifecycle`: защита постоянной БД от очистки и пересоздания схемы при старте.

### Modified Capabilities

- `xls-import`: принудительная очистка перед импортом ограничена in-memory БД.

## Impact

- `backend/src/main/java/sr3u/showvisitskeeper/importexport/TestImporter.java`
- `backend/src/main/java/sr3u/showvisitskeeper/config/ProductionDatabaseSafetyPostProcessor.java`
- `backend/src/main/java/sr3u/showvisitskeeper/util/DatabaseUrls.java`
- `backend/src/main/resources/META-INF/spring.factories`
- `backend/src/main/java/sr3u/showvisitskeeper/entities/*.java`, `Tables.java`
- `backend/openspec.yaml`
- `backend/scripts/migrations/2026-12-01-widen-avatar-url.sql`
- `backend/README.md`
