# Tasks

## 1. Исправление поиска

- [x] 1.1 `ProductionService.find`: seed всеми постановками при отсутствии фильтров по связанным идентификаторам — verify with `.\mvnw.cmd test`
- [x] 1.2 `CompositionService.find`: seed всеми произведениями при отсутствии фильтров по связанным идентификаторам — verify with `.\mvnw.cmd test`
- [x] 1.3 `ProductionRepositoryService.findAll()` / `CompositionRepositoryService.findAll()` — verify with `.\mvnw.cmd test`
- [x] 1.4 `CompositionService.find`: сортировка по `name` устойчива к `null` (`nullsFirst`) — verify with `.\mvnw.cmd test`
- [x] 1.5 Регрессионные тесты `SearchNoFiltersApiTests` — verify with `.\mvnw.cmd test -Dtest=SearchNoFiltersApiTests`

## 2. Спецификация

- [x] 2.1 Обновить `specs/search-api/spec.md` (MODIFIED `Фильтрация произведений и постановок` + сценарий без фильтров) — verify with `npx -y @fission-ai/openspec@latest validate --all`
