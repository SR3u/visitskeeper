# Proposal

## Why

Картинки сейчас хранятся только как внешние URL в поле `avatarUrl`. Требуется локальное хранение:
отдельная таблица `images`, файлы в настраиваемой папке, локальные плейсхолдеры, выдача картинок,
загрузка из файла/по ссылке, фоновая миграция уже существующих внешних URL.

## What Changes

- Новая сущность `ImageEntity`, таблица `images`: `id` (UUID), `path` (локальный путь).
- Папка картинок: `app.images.storage-dir` в `application.yaml` / `application.properties`, по умолчанию `/visitskeeper/storage/images`.
- Поле `avatarUrl` сущностей `person`, `venue`, `composition_type`, `composition`, `production` теперь содержит локальный адрес `/images/{id}` (или пусто); при отображении подставляется локальный плейсхолдер.
- Новые endpoints:
  - `GET /images/{id}` — выдать картинку из папки картинок;
  - `POST /images/upload` (multipart `file`) — загрузить из файла;
  - `POST /images/upload-url` (`{"url": "..."}`) — скачать по ссылке и сохранить локально; алиас `POST /images/from-url`.
- Картинки-плейсхолдеры создаются локально в той же папке (общий `placeholder.png`, `placeholder-person.png`) и записи `images`.
- Фоновая задача `ImageMigrationService` (периодически и по вызову `migrateExistingImages()`): находит сущности с внешними `http(s)` url в `avatarUrl`, скачивает изображения, сохраняет локально, переписывает `avatarUrl` на `/images/{id}`; известные внешние плейсхолдеры переводятся на локальные; ошибки скачивания логируются, значение остаётся без изменений.
- Обновление OpenAPI (`backend/openspec.yaml`).

## Capabilities

### New Capabilities
- `image-storage`: локальное хранение, выдача и загрузка картинок, плейсхолдеры, фоновая миграция.

### Modified Capabilities
- `item-api`: `avatarUrl` ссылается на локально сохранённую картинку `/images/{id}`.

## Impact

- Backend: `entities.ImageEntity`, `repo.repositories.ImageRepository`, `service.ImageStorageService`, `service.ImageMigrationService`, `controller.ImageController`, `config.ImageSchemaBootstrap`, `@EnableScheduling`, `app.images.*`, `backend/openspec.yaml`.
- Frontend: компоненты `ImageField`, `ImageChangeDialog`, редактор и слияние показывают картинку/плейсхолдер вместо url/id; `imageUtils`.
- **BREAKING**: `avatarUrl` больше не хранит внешний URL; внешние значения локализуются фоновой задачей.
