# Tasks

## 1. Защита данных на постоянной БД

- [x] 1.1 Очистка только для in-memory БД (`TestImporter`, `DatabaseUrls`) — verify with `.\mvnw.cmd test`
- [x] 1.2 Принудительный `ddl-auto=none` для постоянной БД (`ProductionDatabaseSafetyPostProcessor` + `spring.factories`) — verify with `.\mvnw.cmd test`
- [x] 1.3 Тесты `DatabaseUrlsTest`, `ProductionDatabaseSafetyPostProcessorTests` — verify with `.\mvnw.cmd test`

## 2. Схема и миграция

- [x] 2.1 `avatar_url` → `varchar(8192)` в сущностях, `Tables.URL_LENGTH` и `openspec.yaml` — verify with `.\mvnw.cmd test`
- [x] 2.2 Идемпотентная SQL-миграция для PostgreSQL в `scripts/migrations/2026-12-01-widen-avatar-url.sql` — verify with review

## 3. Документация

- [x] 3.1 README: прод-режим, безопасность данных, порядок применения миграций — verify with review
