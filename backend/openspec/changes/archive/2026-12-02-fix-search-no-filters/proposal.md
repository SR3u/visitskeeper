# Proposal

## Why

На окне редактирования визита не находятся произведения/постановки. `GET /item/production/search` и `GET /item/composition/search`
возвращают пустой `content`, если не передан ни один фильтр по связанным идентификаторам. В частности, текстовый поиск постановок
`GET /item/production/search?s=<text>` без других фильтров всегда возвращает пустой результат, а `GET /item/composition/search`
без фильтров всегда возвращает пустой `content`. `ProductionService.find` и `CompositionService.find` добавляют в результат только
элементы, совпавшие с переданными фильтрами, и никогда не возвращают все сущности, когда фильтры не заданы.

## What Changes

- `ProductionService.find`: если не передан ни один фильтр по связанным идентификаторам (`id`, `venueId`, `directorId`,
  `conductorId`, `composerId`, `visitId`, `artistId`, `attendeeId`, `compositionTypeId`, `compositionId`), добавить все постановки;
  затем применяется фильтр `s`, пагинация и сортировка.
- `CompositionService.find`: если не передан ни один фильтр по связанным идентификаторам, добавить все произведения; затем
  сортировка и пагинация. Сортировка по `name` устойчива к `null`.
- `ProductionRepositoryService.findAll()`, `CompositionRepositoryService.findAll()`.
- Добавлены тесты `SearchNoFiltersApiTests`.
- Нет breaking-изменений контракта; ранее всегда пустой ответ без фильтров становится корректным непустым.

## Capabilities

### Modified Capabilities

- `search-api`: поведение `GET /item/production/search` и `GET /item/composition/search` без фильтров и `s`-поиск постановок.

## Impact

- `backend/src/main/java/sr3u/showvisitskeeper/service/ProductionService.java`
- `backend/src/main/java/sr3u/showvisitskeeper/service/CompositionService.java`
- `backend/src/main/java/sr3u/showvisitskeeper/repo/service/ProductionRepositoryService.java`
- `backend/src/main/java/sr3u/showvisitskeeper/repo/service/CompositionRepositoryService.java`
- `backend/openspec/specs/search-api/spec.md`
- Контракт `backend/openspec.yaml` не меняется.
