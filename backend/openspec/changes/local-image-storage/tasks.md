# Tasks

## 1. Backend storage

- [x] 1.1 `ImageEntity` + `ImageRepository`: таблица `images` (`id` UUID, `path` локальный путь) — verify with `.\mvnw.cmd test`
- [x] 1.2 `ImageStorageService`: папка `app.images.storage-dir`, default `/visitskeeper/storage/images`, сохранение файлов, placeholders — verify with `.\mvnw.cmd test`
- [x] 1.3 `ImageController`: `GET /images/{id}`, `POST /images/upload`, `POST /images/upload-url` (+ `/images/from-url`) — verify with `.\mvnw.cmd test`
- [x] 1.4 `ImageSchemaBootstrap`: `CREATE TABLE IF NOT EXISTS images` + placeholders — verify with `.\mvnw.cmd test`

## 2. Background migration

- [x] 2.1 `ImageMigrationService` `@Scheduled`: сущности с внешними `avatarUrl` → локальные `/images/{id}`; ошибки не останавливают задачу — verify with `.\mvnw.cmd test`
- [x] 2.2 Известные внешние плейсхолдеры → локальные плейсхолдеры — verify with `.\mvnw.cmd test`
- [x] 2.3 `@EnableScheduling` + `app.images.migration.*` — verify with `.\mvnw.cmd test`

## 3. API docs

- [x] 3.1 `backend/openspec.yaml`: `/images/*`, `ImageInfo`, `avatarUrl` — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 4. Frontend

- [x] 4.1 `imageUtils`: `imageSrc`, placeholder, `/images/{id}`, upload helpers; `avatarUrlFix` → локальный endpoint
- [x] 4.2 `ImageField` + `ImageChangeDialog`: картинка/плейсхолдер + «Изменить картинку»; текущая картинка; «Загрузить из файла»; «Загрузить по ссылке»; drag and drop — verify with `npm test`
- [x] 4.3 `ItemEditorDialog` + `ItemMergeDialog`: вместо url/id показывать картинку или плейсхолдер для `person`, `venue`, `composition_type`, `composition`, `production` — verify with `npm test`
- [x] 4.4 Vite proxy `/images`
