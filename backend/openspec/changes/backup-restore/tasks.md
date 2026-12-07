# Tasks

## 1. Backend backup/restore

- [x] 1.1 `BackupService`: создание ZIP (`images/` + `data/*.json`), JSON-массивы всех сущностей, вложенные сущности по id — verify with `.\mvnw.cmd test -Dtest=BackupRestoreApiTests`
- [x] 1.2 `BackupService.restoreBackup`: очистка и восстановление всех сущностей + картинок; защита имён и zip slip — verify with `.\mvnw.cmd test -Dtest=BackupRestoreApiTests`
- [x] 1.3 `BackupController`: `POST /admin/backups`, `GET /admin/backups`, `GET /admin/backups/download`, `POST /admin/backups/upload`, `POST /admin/backups/restore`; только ADMIN — verify with `.\mvnw.cmd test -Dtest=BackupRestoreApiTests`
- [x] 1.4 `application.yaml`: `app.backups.storage-dir`, multipart limits — verify with `.\mvnw.cmd test`

## 2. Role checks on mutation endpoints

- [x] 2.1 `AuthFilter`: `/admin/**`, `/images/upload*`, `PUT /auth/me`; `WRITE`/`ADMIN`; `ADMIN` — verify with `.\mvnw.cmd test`
- [x] 2.2 `ItemController`: `requireWrite()` на всех POST/PUT/DELETE (+merge) — verify with `.\mvnw.cmd test`
- [x] 2.3 `AuthController`: `PUT /me`, `/users` ADMIN — verify with `.\mvnw.cmd test`
- [x] 2.4 `ImageController`: `POST /images/upload`, `/images/upload-url`, `/images/from-url` — verify with `.\mvnw.cmd test`

## 3. Docs

- [x] 3.1 `backend/openspec.yaml`: `/admin/backups*`, `BackupInfo`, `RestoreResult`, роли — verify with `npx -y @fission-ai/openspec@latest validate --all`
- [x] 3.2 OpenSpec change `backup-restore` — verify with `npx -y @fission-ai/openspec@latest validate --all`
