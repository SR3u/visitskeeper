# Tasks

## 1. Реализация сортировки

- [x] 1.1 Добавить `SortBy`, `SortValues`, `SortComparator`, `DbSortService` — verify with `.\mvnw.cmd test -Dtest=SortByApiTests`
- [x] 1.2 Передать `sortBy` через `SearchController`, `ItemController`, `Query`/`StreamQuery`/`PagedQuery` — verify with `.\mvnw.cmd compile`
- [x] 1.3 Применить сортировку в `/search/json` searcher-ах и `/item/*/search` сервисах — verify with `.\mvnw.cmd test -Dtest=SortByApiTests`
- [x] 1.4 Обновить `backend/openspec.yaml` параметром `SortBy` — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 2. Проверка

- [x] 2.1 Интеграционные тесты сортировки всех эндпоинтов — verify with `.\mvnw.cmd test -Dtest=SortByApiTests`
- [x] 2.2 Полный прогон тестов — verify with `.\mvnw.cmd test`
