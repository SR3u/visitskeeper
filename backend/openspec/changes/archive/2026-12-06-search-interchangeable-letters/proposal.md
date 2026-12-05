# Proposal

## Why

Поиск не учитывал часто взаимозаменяемые на письме буквы: поисковый запрос `е` не находил
записи с `ё`, и наоборот. При этом в базе есть записи и с `ё`, и с `е`, а в русской
орфографии `ё` допускается заменять на `е`. Сопоставление `LIKE` по `lower(col) LIKE lower(?)`
(H2/PostgreSQL) приводит регистр, но не различает варианты написания одной буквы.

## What Changes

- Введена нормализация текста для поиска (`util/SearchText`): обрезка по краям, нижний регистр
  (`Locale.ROOT`) и приведение часто взаимозаменяемых на письме букв к единой форме.
  Ключевая пара: русские `ё`/`Ё` -> `е` (`ё` официально допускает замену на `е`).
  Нормализация применяется симметрично — и к искомой строке `s`, и к сравниваемому значению.
  Механизм расширяем новыми парами взаимозаменяемых букв.
- **Сопоставление выполняется на стороне базы данных** (`prefer db side`). Поисковые методы
  репозиториев (`findByShortNameContainingIgnoreCase`, `findByFullNameContainingIgnoreCase`,
  `findByNameContainingIgnoreCase`, `findByValueContainingIgnoreCase`, `findByShortNameContainingIgnoreCase`
  для `Person`, `Venue`, `Composition`, `CompositionType`) переведены с генерируемого Spring Data
  `LIKE` на нативные запросы с `translate(lower(col), 'ёЁ', 'ее') LIKE :pattern ESCAPE '\'`.
  Параметр `:pattern` формируется `SearchText.likePattern(...)`: нормализованная строка,
  обёрнутая в `%...%`, с экранированием спецсимволов `LIKE` `%`, `_`, `\` (как и раньше — литерально).
  SQL `translate` + `lower` портируемы на H2 и PostgreSQL; сигнатуры сервисов сохранены
  (обратносовместимо, `default`-методы в репозиториях).
- `GET /search/json` `s`: нормализация `SearchController.normalize` теперь `SearchText.normalize`
  (trim + нижний регистр + `ё`->`е`); поверх этого репозитории снова нормализуют параметр
  (идемпотентно).
- `GET /item/production/search` `s` (`ProductionService.find`): фильтр по отображаемому имени
  постановки (название произведения + режиссёры) сравнивается в нормализованной форме
  (`SearchText.normalize`, `ё`->`е`, регистр не важен, trim; blank `s` не фильтрует).
  Сопоставление остаётся в памяти, т.к. отображаемое имя составное и не является отдельным столбцом БД.
- Поведение, не связанное с буквами, не меняется: trim, регистронезависимость, литеральные `%`/`_`,
  `item_types_order`, пагинация, фильтры по связанным идентификаторам.

**Не breaking:** ранее находившиеся совпадения продолжают находиться; дополнительно находятся
совпадения, различающиеся только вариантом написания взаимозаменяемых букв.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- `search-api`: требование `Общий поиск` — поисковая строка сравнивается без учёта регистра **и**
  без различия часто взаимозаменяемых на письме букв (например `ё`/`е`), нормализация симметрична
  (запрос и хранимое значение); сопоставление выполняется на стороне БД.
- `search-api`: требование `Фильтрация произведений и постановок` — текстовый поиск постановок `s`
  тоже не различает `ё`/`е` и регистр.

## Impact

- `util/SearchText.java` (новый).
- `repo/repositories/PersonRepository.java`, `VenueRepository.java`, `CompositionRepository.java`,
  `CompositionTypeRepository.java`: поисковые методы `@Query(nativeQuery=true)` + `translate(lower(...))`;
  `default`-обёртки с `SearchText.likePattern(...)`. Сервисы (`PersonRepositoryService`,
  `VenueRepositoryService`, `CompositionRepositoryService`, `CompositionTypeRepositoryService`,
  `CompositionTypeSearcher`) не меняются.
- `controller/html/SearchController.java`: `normalize` -> `SearchText.normalize`.
- `service/ProductionService.java`: фильтр `s` -> `SearchText.normalize`.
- `backend/openspec.yaml`: описания параметров `s` для `/search/json` и `/item/production/search`.
- `backend/openspec/specs/search-api/spec.md`: дельта спецификации.
- Контроллеры REST не меняются; внешний API не меняется.
