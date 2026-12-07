# Tasks

## 1. API client

- [x] 1.1 `backups.js`: create/list/download/upload/restore — verify with `npx vitest run src/Backup*`
- [x] 1.2 `vite.config.js`: `/admin` proxy — verify with `npm run build`

## 2. UI

- [x] 2.1 `ServerSettingsDialog`: кнопки «Создать бэкап», «Управление бэкапами», «Восстановить из бэкапа»; только ADMIN — verify with `npx vitest run src/ServerSettingsDialog*`
- [x] 2.2 `BackupGridDialog` mode `restore` / `manage`; GridView; «Загрузить бэкап»; «Скачать бэкап» — verify with `npx vitest run src/BackupGridDialog.test.jsx`
- [x] 2.3 `BackupRestoreConfirmDialog`: «Отмена» + «Восстановить»; disabled до кода; `deleteCode` + `confirmationCodeMatches`; random UUID при открытии — verify with `npx vitest run src/BackupRestoreConfirmDialog.test.jsx`
- [x] 2.4 `BackupUploadDialog`: drag and drop; ZIP; `onUploaded` — verify with `npx vitest run src/BackupUploadDialog.test.jsx`

## 3. Verification

- [x] 3.1 `npm test` — verify with `npm test`
- [x] 3.2 `npm run build` — verify with `npm run build`
- [x] 3.3 OpenSpec validate — verify with `npx -y @fission-ai/openspec@latest validate --all`
