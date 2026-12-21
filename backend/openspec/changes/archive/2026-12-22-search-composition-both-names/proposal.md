# Proposal

## Why

При создании постановки поиск произведения работает ненадёжно. Селектор `Произведение` в
`ItemEditorDialog` берёт одну страницу `GET /item/composition/search` и фильтрует её в браузере
только по `name`/`displayName`: свежесозданное произведение или совпадение на другой странице
не находится, полное название (`fullName`) не учитывается. Сам серверный поиск
`GET /search/json` для типа `COMPOSITION` (`CompositionSearcher`) тоже ищет только по `name`.

## What Changes

- `CompositionRepository`: новый метод `findByFullNameContainingIgnoreCase` — подстроковый
  поиск по `COMPOSITION.FULL_NAME` на стороне БД с `translate(lower(col), 'ёЁ', 'ее')`
  и `SearchText.likePattern` (trim, нижний регистр, взаимозаменяемые буквы, литеральные `%`/`_`).
- `CompositionRepositoryService`: обёртка `findByFullNameContaining` (аналог существующей
  `findByNameContaining`).
- `CompositionSearcher.find`: объединяет результаты поиска по `name` и `fullName`,
  дедуплицирует по `id` и сортирует по названию. Внешний контракт `/search/json` не меняется.
- `backend/openspec.yaml`: описание параметра `s` у `/search/json` дополнено указанием, что
  для `COMPOSITION` поиск идёт по обоим полям.
- `search-api` spec: новое требование `Поиск произведений по обоим названиям` со сценариями
  совпадения по `fullName` и по обоим полям без дублей.

**Не breaking:** предыдущие совпадения по `name` остаются, добавляются совпадения по `fullName`.

## Capabilities

### Modified Capabilities

- `search-api`: новое требование о поиске произведений по `name` и `fullName` сразу.

## Impact

- `repo/repositories/CompositionRepository.java`, `repo/service/CompositionRepositoryService.java`,
  `service/CompositionSearcher.java`.
- Тест `CompositionFullNameSearchApiTests` (`backend/src/test/java/sr3u/showvisitskeeper/`).
- `backend/openspec.yaml`, `backend/openspec/specs/search-api/spec.md`.
