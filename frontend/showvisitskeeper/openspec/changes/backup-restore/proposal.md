# Proposal

## Why

В окне настроек сервера (`ServerSettingsDialog`) администратору нужны операции backup and restore: создание бэкапа, управление бэкапами, восстановление из бэкапа. Backend предоставляет `/admin/backups*`, требует роль `ADMIN`; frontend также проверяет роль.

## What Changes

- `ServerSettingsDialog` (только `isAdmin` / `user.role === 'ADMIN'`):
  - кнопка «Создать бэкап» — `POST /admin/backups`, запускает создание бэкапа;
  - кнопка «Управление бэкапами» — открывает `BackupGridDialog mode="manage"`;
  - кнопка «Восстановить из бэкапа» — открывает `BackupGridDialog mode="restore"`.
- `BackupGridDialog`: `GridView` с бэкапами; колонки имя/размер/время.
  - mode `restore`: при выборе бэкапа — `BackupRestoreConfirmDialog`; в окне выбора кнопка «Загрузить бэкап»
    открывает `BackupUploadDialog` (drag and drop); по завершении загрузки — `BackupRestoreConfirmDialog`.
  - mode `manage`: кнопка «Скачать бэкап» (скачивает выбранный в GridView бэкап); кнопка «Удалить бэкап»
    удаляет выбранный бэкап после `BackupDeleteDialog`; кнопка «Загрузить бэкап»
    открывает `BackupUploadDialog` (drag and drop); после загрузки без восстановления.
- `BackupRestoreConfirmDialog`: заголовок «Восстановление из бэкапа»; кнопки «Отмена» и «Восстановить»;
  кнопка «Восстановить» неактивна, пока не введён код подтверждения; код подтверждения — как при удалении
  сущности (`deleteCode`, `confirmationCodeMatches`); случайный UUID выбирается при открытии окна (`randomUuid`).
- `BackupDeleteDialog`: кнопки «Отмена» и «Удалить»; кнопка «Удалить» неактивна до кода подтверждения;
  случайный UUID при открытии; удаляется выбранный бэкап.
- `BackupUploadDialog`: загрузка ZIP-бэкапа; drag and drop; файловый выбор; ошибки загрузки.
- API-клиент `backups.js`: `createBackup`, `listBackups`, `downloadBackup`, `deleteBackup`, `uploadBackup`, `restoreBackup`.
- `vite.config.js`: dev-proxy `/admin`.

## Capabilities

### New Capabilities
- `backup-restore`: UI + API-клиент backup and restore.

### Modified Capabilities
- `frontend-settings`: `ServerSettingsDialog` содержит кнопки Создать бэкап / Управление бэкапами / Восстановить из бэкапа; доступно только ADMIN.

## Impact

- Frontend: `ServerSettingsDialog`, `BackupGridDialog`, `BackupUploadDialog`, `BackupRestoreConfirmDialog`, `backups.js`.
- Backend API (implemented separately): `/admin/backups`, `/admin/backups/download`, `/admin/backups/upload`, `/admin/backups/restore`.
