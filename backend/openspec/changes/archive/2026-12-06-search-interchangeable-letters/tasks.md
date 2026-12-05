# Tasks

## 1. Нормализация текста поиска

- [x] 1.1 Создать `util/SearchText`: `normalize` (null->"", trim, нижний регистр `Locale.ROOT`, взаимозаменяемые буквы `ё`/`Ё`->`е`), `likePattern` (обёртка `%...%` + экранирование `%`/`_`/`\` для SQL `LIKE ... ESCAPE '\'`), `contains`/`containsNormalized` — verify with `.\mvnw.cmd test -Dtest=SearchTextTest`
- [x] 1.2 `SearchController.normalize` (`GET /search/json` `s`) использует `SearchText.normalize` — verify with `.\mvnw.cmd test`

## 2. Сопоставление на стороне БД (prefer db side)

- [x] 2.1 `PersonRepository.findByShortNameContainingIgnoreCase` / `findByFullNameContainingIgnoreCase`: `@Query(nativeQuery=true)` `translate(lower(col),'ёЁ','ее') LIKE :pattern ESCAPE '\'`, `default`-обёртка `SearchText.likePattern`; сигнатура сервиса `PersonRepositoryService` сохранена — verify with `.\mvnw.cmd test`
- [x] 2.2 `VenueRepository.findByShortNameContainingIgnoreCase`: то же для `VENUES.SHORT_NAME`; `VenueRepositoryService` не меняется — verify with `.\mvnw.cmd test`
- [x] 2.3 `CompositionRepository.findByNameContainingIgnoreCase`: то же для `COMPOSITION.NAME`; `CompositionRepositoryService` не меняется — verify with `.\mvnw.cmd test`
- [x] 2.4 `CompositionTypeRepository.findByValueContainingIgnoreCase` / `findByShortNameContainingIgnoreCase`: то же для `SHOW_TYPES.STR_VALUE` / `SHOW_TYPES.SHORT_NAME`; `CompositionTypeRepositoryService`, `CompositionTypeSearcher` не меняются — verify with `.\mvnw.cmd test`
- [x] 2.5 Переносимость H2 + PostgreSQL: `translate` + `lower`, `||` не используется, экранирование `ESCAPE '\'`, спецсимволы `%`/`_` литеральны — verify with `.\mvnw.cmd test`

## 3. Поиск постановок

- [x] 3.1 `ProductionService.find` (`GET /item/production/search?s=`): фильтр по отображаемому имени в нормализованной форме `SearchText.normalize` (`ё`->`е`, регистр, trim; blank не фильтрует); сопоставление в памяти (составное отображаемое имя) — verify with `.\mvnw.cmd test -Dtest=SearchInterchangeableLettersApiTests`

## 4. Тесты

- [x] 4.1 `SearchTextTest`: normalize/likePattern/contains, `ё`/`Ё`->`е`, регистр, trim, `%`/`_`/`\` — verify with `.\mvnw.cmd test -Dtest=SearchTextTest`
- [x] 4.2 `SearchInterchangeableLettersApiTests`: `GET /search/json` находит запись с `ё` по `е` и наоборот (`Ёлочка/Елочка`, `Зелёная/Зеленая`, `Режиссёр/Режиссер`), регистр, подстрока, `GET /item/production/search?s`, `COMPOSITION_TYPE` — verify with `.\mvnw.cmd test -Dtest=SearchInterchangeableLettersApiTests`
- [x] 4.3 Регрессия: `SearchTrimCaseInsensitiveApiTests`, `SearchNoFiltersApiTests` (trim, регистр, литеральные `%`/`_`, `item_types_order`, пагинация) — verify with `.\mvnw.cmd test`

## 5. Контракт и спецификация

- [x] 5.1 `backend/openspec.yaml` `/search/json` `s` и `/item/production/search` `s`: trim + регистр + взаимозаменяемые буквы `ё`/`е`; сопоставление на стороне БД — verify with `npx -y @fission-ai/openspec@latest validate --all`
- [x] 5.2 `search-api` spec delta (`Общий поиск`, `Фильтрация произведений и постановок`) — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 6. Проверка

- [x] 6.1 `.\mvnw.cmd test` — `BUILD SUCCESS` — verify `.\mvnw.cmd test`
- [x] 6.2 `npx -y @fission-ai/openspec@latest validate --all`
