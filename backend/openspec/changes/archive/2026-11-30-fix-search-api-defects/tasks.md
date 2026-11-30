# Tasks

## 1. Исправления

- [x] 1.1 Вернуть `EntityType.VENUE` из `VenueSearcher.getEntityType()` — проверить, что `git grep "EntityType.VENUE"` находит площадку, а `openspec validate --all` проходит
- [x] 1.2 Исправить ссылку результата типа произведения на `/html/composition_type?id=` — проверить `git grep "/html/composition_type"`
- [x] 1.3 Заменить передачу `pageSize`/`page` на `unbox(...)` в `ItemController.searchProduction` — проверить, что в вызове нет прямых `Long`-параметров
- [x] 1.4 Скомпилировать backend командой `.\mvnw.cmd -q -DskipTests compile` — сборка завершается успешно

## Workflow follow-up

- Archive the change after verification.
