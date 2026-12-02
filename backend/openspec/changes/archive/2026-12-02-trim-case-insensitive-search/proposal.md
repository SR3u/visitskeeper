# Proposal

## Why

Текстовый поиск `s` (`GET /search/json`, `GET /item/production/search`) объявлен нечувствительным к регистру
(`search-api`, `openspec.yaml`), но фактически:

- входная строка только приводится к нижнему регистру (`String::toLowerCase()` без `Locale`), а колонки БД
  сравниваются как есть; сгенерированный SQL `col LIKE ? escape '\'` на H2/PostgreSQL чувствителен к регистру;
  нечувствительность работает лишь потому, что XLS-импорт (`Saver`) кладёт `name`/`shortName` в нижний регистр,
  а сущности, созданные через API со смешанным регистром, не находятся;
- `s` не обрезается по краям: `s= большой ` не находит `большой`.

## What Changes

- `GET /search/json` `s`: **trim** по краям + приведение к нижнему регистру `Locale.ROOT`; пусто после trim → `""`.
- `GET /item/production/search` `s`: **trim** по краям + `Locale.ROOT` для фильтрации `Production.getDisplayName()`;
  blank `s` по-прежнему отключает фильтр.
- Полнотекстовые поля ищутся через Spring Data `…ContainingIgnoreCase` (SQL `lower(col) LIKE lower(?)`, сохраняя
  экранирование `%`/`_` в `s`, `escape '\'`): `PersonEntity.shortName`/`fullName`, `VenueEntity.shortName`,
  `CompositionTypeEntity.value`/`shortName`, `CompositionEntity.name`. Поиск по `PERSON`/`VENUE`/`COMPOSITION_TYPE`/
  `COMPOSITION` и транзитивный матчинг `VISIT`/`PRODUCTION` становятся **реально нечувствительными к регистру**
  независимо от регистра хранимых данных и коллации БД.
- Имена методов репозиториев `findBy…Containing` → `findBy…ContainingIgnoreCase`; имена методов сервисов
  (`*RepositoryService`) сохраняются.
- НЕ breaking: ранее не находившиеся mixed-case сущности теперь находятся; остальное поведение не меняется.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- `search-api`: требование общего поиска + текстовый поиск постановок — `s` обрезается по краям; нечувствительность к
  регистру реализуется в БД (`…IgnoreCase`), а не только lowercase входной строки и lowercase-данными.

## Impact

- `controller/html/SearchController.java`, `service/ProductionService.java`
- `repo/repositories/PersonRepository.java`, `VenueRepository.java`, `CompositionTypeRepository.java`,
  `CompositionRepository.java`; `repo/service/PersonRepositoryService.java`, `VenueRepositoryService.java`,
  `CompositionTypeRepositoryService.java`, `CompositionRepositoryService.java`
- `service/PersonSearcher.java`, `CompositionTypeSearcher.java`, `VisitSearcher.java`, `ProductionSearcher.java`
- `backend/openspec.yaml`, `backend/openspec/specs/search-api/spec.md`
