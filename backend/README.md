# Show Visits Keeper — backend

Spring Boot 3.5 / Java 17. REST API: `GET/POST/PUT /item/...`, `GET /search/json`, HTML-страницы `/html/...`.
Описание API — `openspec.yaml`.

## Сборка и тесты

```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-17'
.\mvnw.cmd test
```

## Базы данных

- По умолчанию (без `spring.datasource.*`) приложение использует H2 in-memory: схема создаётся при
  старте, данные импортируются из `theaters.xls`.
- Прод работает на PostgreSQL; параметры подключения задаются во внешнем конфиге
  (`-Dspring.config.location=.../application.properties`).

### Безопасность данных на постоянной БД

- Очистка по `app.db.drop.all.on.restart=true` выполняется только для in-memory БД. На PostgreSQL
  флаг игнорируется, в лог пишется предупреждение.
- Если явно задан разрушительный `spring.jpa.hibernate.ddl-auto=create|create-drop`
  (или `spring.jpa.properties.hibernate.hbm2ddl.auto`), для постоянной БД значение принудительно
  заменяется на `none`.
- Рабочие значения для прода: `spring.jpa.hibernate.ddl-auto=none` (или `validate`) и
  `app.db.drop.all.on.restart=false`.

### Миграции схемы

SQL-миграции лежат в `scripts/migrations/` и применяются к прод-базе до деплоя новой версии:

```bash
psql "$DATABASE_URL" -f scripts/migrations/2026-12-01-widen-avatar-url.sql
```

Скрипты идемпотентны: повторный запуск ничего не меняет.
