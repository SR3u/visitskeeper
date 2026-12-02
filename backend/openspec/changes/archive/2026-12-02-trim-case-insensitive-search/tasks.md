# Tasks

## 1. Нормализация входной строки

- [x] 1.1 `SearchController` `/search/json`: `s` → trim + `toLowerCase(Locale.ROOT)`, null → `""` — verify with `.\mvnw.cmd test` + `GET /search/json?s=%20БОЛЬШОЙ%20`
- [x] 1.2 `ProductionService.find` `s`: trim + `Locale.ROOT`, blank → no filter; `filter` и `getDisplayName()` в нижнем регистре `Locale.ROOT` — verify with `.\mvnw.cmd test` + `GET /item/production/search?...&s=%20Текст%20`

## 2. Нечувствительность к регистру в БД

- [x] 2.1 `PersonRepository.findByShortNameContaining`→`findByShortNameContainingIgnoreCase`, `findByFullNameContaining`→`findByFullNameContainingIgnoreCase`; `PersonRepositoryService` — verify with `.\mvnw.cmd test` + mixed-case PERSON
- [x] 2.2 `VenueRepository.findByShortNameContaining`→`findByShortNameContainingIgnoreCase`; `VenueRepositoryService` — verify with `.\mvnw.cmd test` + mixed-case VENUE
- [x] 2.3 `CompositionTypeRepository.findByValueContaining`/`findByShortNameContaining`→`…IgnoreCase`; `CompositionTypeRepositoryService`, `CompositionTypeSearcher` — verify with `.\mvnw.cmd test` + mixed-case COMPOSITION_TYPE
- [x] 2.4 `CompositionRepository.findByNameContaining`→`findByNameContainingIgnoreCase`; `CompositionRepositoryService`, `CompositionSearcher`, `ProductionSearcher`, `VisitSearcher` — verify with `.\mvnw.cmd test` + mixed-case COMPOSITION + транзитивный VISIT/PRODUCTION

## 3. Контракт

- [x] 3.1 `backend/openspec.yaml` `/search/json` `s`, `/item/production/search` `s`: trim + регистр не важен — verify with `npx -y @fission-ai/openspec@latest validate --all`
- [x] 3.2 `search-api` spec обновлён (delta) — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 4. Проверка

- [x] 4.1 `.\mvnw.cmd test` — verify `BUILD SUCCESS`, 49+ tests
- [x] 4.2 Live check H2: mixed-case `name`/`shortName`, `s` с пробелами, `s=_`/`s=%` литералы, `/item/production/search?s` — verify `items>0`

