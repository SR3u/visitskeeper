# Tasks

## 1. Spec

- [x] 1.1 Создать proposal и MODIFIED/ADDED-дельту `frontend-search` — проверено `npx -y @fission-ai/openspec@latest validate --all`

## 2. Реализация

- [x] 2.1 Заменить `overflowX: 'hidden'` на `overflowX: 'auto'` в панели поиска `GoogleSearchBar` — проверено `npm run build`
- [x] 2.2 Обновить тест стилей панели — проверено `npx vitest run src/GoogleSearchBarDrawerWidth.test.jsx`

## 3. Завершение

- [x] 3.1 Прогнать проверки: `npx vitest run --maxWorkers=2` (36 файлов, 163 теста), `npm run build`, `npx -y @fission-ai/openspec@latest validate --all`. При запуске `npm test` без ограничения воркеров окружение иногда падает по памяти (OOM worker forks), что не связано с изменением.
- [x] 3.2 Применить дельту к `openspec/specs/frontend-search/spec.md` и заархивировать change
