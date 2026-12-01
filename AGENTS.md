# OpenCode Agent Memory — showvisitskeeper

## User instructions (confirmed by user, 2026-11-30)

1. Проект содержит `backend/openspec.yaml` (OpenAPI 3.0) — описание всех REST-запросов.
2. При правке контроллеров нужно **одновременно править и `backend/openspec.yaml`**, чтобы спека не разошлась с кодом.
3. `backend/openspec.yaml` — источник справки по поведению системы (вложенные сущности, форматы ответов, пагинация).

## Key facts about the system (learned 2026-11-30)

- Backend: Spring Boot 3.5, Java 17, Maven. REST API: read (`GET`) plus write (`POST`/`PUT`/`DELETE` on `/item/{kind}`), UUID ids, camelCase JSON, `_type` discriminator.
- Backend OpenSpec (backend/): schema `spec-driven`, specs `item-api`, `search-api`, `xls-import`, `visit-data-model`; archived change `2026-11-30-fix-search-api-defects` (VenueSearcher → VENUE, CompositionTypeSearcher → /html/composition_type?id=, ItemController.searchProduction → unbox(pageSize), unbox(page)).
- Frontend OpenSpec (frontend/showvisitskeeper/): schema `spec-driven`, specs `frontend-api-client`, `frontend-search`, `frontend-item-view`, `frontend-theme`; committed f8b4d14.
- Docker: backend `sr3u/visitkeeper-back:<ts>` (e.g. 20261130181820), frontend `sr3u/visitkeeper-front:<ts>` (e.g. 20261130181954). Scripts: backend/docker-build.sh, frontend/showvisitskeeper/docker-build.sh. Backend script also runs `mvn clean install -Dmaven.test.skip=true`.

## Q&A memory

- Q: В каких ответах есть вложенные сущности типа "person"?
- A: В item-ответах: /item/visit (conductor, attendees, artists; productions→directors), /item/production (directors; composition→composers), /item/composition (composers). В paged /item/*/search ответах — тоже через content[]. Плоские ответы: /item/person, /search/json (SearchListEntity без вложенности).

## Tech debt / known issues (not yet fixed)

- HomeController maps `/` to missing template `index`.
- `app.db.drop.all.on.restart` property undefined.
- Backend context test fails on unresolved placeholder.
- Backend tests not run after fixes (docker-build.sh skips tests: -Dmaven.test.skip=true).

## Workflow rules

- OpenSpec workflow: propose → implement → archive (moves to openspec/changes/archive/<YYYY-MM-DD>-<id>/).
- Specs/proposals in Russian; structural headings and SHALL/MUST in English.
- Verification backend: `.\mvnw.cmd test` or `./mvnw test`; validate: `npx -y @fission-ai/openspec@latest validate --all`.
- Frontend verification: `npm test`, `npm run build`; validate same command.
