# Tasks

## 1. Backend API

- [x] 1.1 Добавить `POST /item/{kind}/merge` (`merge`) для всех шести `kind` в `ItemController` + `*Service` — verify with `.\mvnw.cmd test`
- [x] 1.2 Перенос ссылок `removeId`→`keepId` для `person`, `venue`, `composition_type`, `composition`, `production`, `visit`; `References.replace`; удаление `removeId`; транзакционность — verify with `.\mvnw.cmd test`
- [x] 1.3 Валидация: `keepId`/`removeId` обязательны и различны (`400`); неизвестные id (`404`) — verify with `.\mvnw.cmd test`
- [x] 1.4 Обновить `backend/openspec.yaml` — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 2. Tests

- [x] 2.1 `EntityMergeApiTests`: перенос ссылок по всем типам; поля оставшейся; удаление `removeId`; `production` без дублей; валидация — verify with `.\mvnw.cmd test -Dtest=EntityMergeApiTests`
