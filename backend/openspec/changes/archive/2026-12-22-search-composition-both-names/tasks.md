# Tasks

## 1. Поиск по полному названию произведения

- [x] 1.1 `CompositionRepository`: `findByFullNameContainingIgnoreCase` через нативный `translate(lower(c.FULL_NAME), 'ёЁ', 'ее') LIKE :pattern ESCAPE '\'` с `SearchText.likePattern` — verify with `.\mvnw.cmd test`
- [x] 1.2 `CompositionRepositoryService.findByFullNameContaining` — обёртка над новым методом репозитория — verify with `.\mvnw.cmd test`
- [x] 1.3 `CompositionSearcher.find`: поиск по `name` и `fullName` с дедупликацией по `id`, сортировка по названию — verify with `.\mvnw.cmd test -Dtest=CompositionFullNameSearchApiTests`

## 2. Тесты

- [x] 2.1 `CompositionFullNameSearchApiTests`: поиск по `fullName` в любом регистре, trim, `ё`/`е`, подстрока, совпадение в обоих полях без дублей — verify with `.\mvnw.cmd test -Dtest=CompositionFullNameSearchApiTests`
- [x] 2.2 Регрессия `SearchTrimCaseInsensitiveApiTests`, `SearchInterchangeableLettersApiTests`, `SearchNoFiltersApiTests` — verify with `.\mvnw.cmd test`

## 3. Контракт и спецификация

- [x] 3.1 `backend/openspec.yaml`: параметр `s` `/search/json` — поиск по `name` и `fullName` для `COMPOSITION` — verify with `npx -y @fission-ai/openspec@latest validate --all`
- [x] 3.2 `search-api` spec delta: новое требование `Поиск произведений по обоим названиям` — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 4. Проверка

- [x] 4.1 `.\mvnw.cmd test` — `BUILD SUCCESS`, 99 тестов — verify with `.\mvnw.cmd test`
- [x] 4.2 `npx -y @fission-ai/openspec@latest validate --all` — 10 passed, 0 failed — verify with `npx -y @fission-ai/openspec@latest validate --all`
