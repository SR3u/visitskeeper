# Tasks

## 1. Серверное исключение сущности из поиска

- [x] 1.1 `Query`, `PagedQuery`, `StreamQuery`: поле `excludeId` и передача параметра через билдеры — verify with `.\mvnw.cmd test`
- [x] 1.2 `SearchController`: принять `excludeId` и передать в оба режима поиска — verify with `.\mvnw.cmd test`
- [x] 1.3 `SearchService.searchStream`: отфильтровать исключённую сущность до `skip`/`limit`, чтобы `pages.items` был согласован с `content` — verify with `.\mvnw.cmd test -Dtest=SearchExcludeIdApiTests`

## 2. Тесты

- [x] 2.1 `SearchExcludeIdApiTests`: исключение в page- и stream-режимах, `pages.items`, работа без параметра — verify with `.\mvnw.cmd test -Dtest=SearchExcludeIdApiTests`
- [x] 2.2 Регрессия общего поиска и слияния — 102 теста, 0 ошибок — verify with `.\mvnw.cmd test`

## 3. Контракт и спецификация

- [x] 3.1 `backend/openspec.yaml`: параметр `excludeId` у `/search/json` — verify with `npx -y @fission-ai/openspec@latest validate --all`
- [x] 3.2 `search-api` spec delta: новое требование и сценарии — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 4. Проверка

- [x] 4.1 `.\mvnw.cmd test` — `BUILD SUCCESS` — verify with `.\mvnw.cmd test`
- [x] 4.2 `npx -y @fission-ai/openspec@latest validate --all` — 10 passed, 0 failed — verify with `npx -y @fission-ai/openspec@latest validate --all`
