# Proposal

## Why

Администратору нужно резервное копирование и восстановление всех данных сервиса: сущностей базы данных и локально сохранённых картинок, а также управление созданными бэкапами.

## What Changes

- Новые endpoint'ы (все только для роли `ADMIN`, проверка роли на backend):
  - `POST /admin/backups` — создать бэкап;
  - `GET /admin/backups` — список бэкапов;
  - `GET /admin/backups/download?name=<file.zip>` — скачать бэкап;
  - `POST /admin/backups/upload` (multipart `file`) — загрузить бэкап без восстановления;
  - `DELETE /admin/backups?name=<file.zip>` — удалить выбранный бэкап;
  - `POST /admin/backups/restore?name=<file.zip>` — восстановить из бэкапа.
- Папка бэкапов: `app.backups.storage-dir`, по умолчанию `/visitskeeper/storage/backups`.
- Формат бэкапа — ZIP-архив:
  - `images/` — копия папки `app.images.storage-dir` (по умолчанию `/visitskeeper/storage/images`);
  - `data/` — файлы `*.json` с массивами всех сущностей базы данных на момент создания бэкапа;
    вложенные сущности заменяются своими id (UUID), по возможности.
- Восстановление заменяет текущие данные всех сущностей и содержимое папки картинок данными из архива;
  защита от обхода каталогов (zip slip); картинки-плейсхолдеры досоздаются при необходимости.
- Для загрузки бэкапов повышен лимит multipart (`spring.servlet.multipart.max-file-size` / `max-request-size`).
- **Проверка ролей на изменение данных**: все `POST`/`PUT`/`DELETE`, меняющие данные в базе,
  требуют роль `WRITE` или `ADMIN` на backend; `PUT /auth/me` теперь требует `WRITE`/`ADMIN`;
  `POST /images/upload`, `POST /images/upload-url`, `POST /images/from-url` требуют `WRITE`/`ADMIN`;
  управление пользователями `/auth/users` требует `ADMIN`. `AuthFilter` проверяет роли,
  controller'ы дополнительно проверяют `currentUser.canWrite()` / `isAdmin()`.
- OpenAPI `backend/openspec.yaml` обновлён.

## Capabilities

### New Capabilities
- `backup-restore`: создание, список, скачивание, загрузка, восстановление ZIP-бэкапов (ADMIN).

### Modified Capabilities
- `auth-api`: все изменяющие данные endpoint'ы проверяют роль `WRITE`/`ADMIN` или `ADMIN` на backend;
  `PUT /auth/me` требует `WRITE`/`ADMIN`.
- `image-storage`: загрузка картинок требует роль `WRITE`/`ADMIN`.

## Impact

- Backend: `BackupController`, `BackupService`, `AuthFilter`, `ItemController`, `AuthController`, `ImageController`, `application.yaml`.
- База данных: восстановление заменяет содержимое всех таблиц сущностей.
- Хранилище: бэкапы в `/visitskeeper/storage/backups`; картинки в `/visitskeeper/storage/images`.
