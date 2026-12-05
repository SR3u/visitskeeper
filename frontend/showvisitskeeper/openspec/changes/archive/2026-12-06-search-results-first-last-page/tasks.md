# Tasks

## 1. Кнопки перехода в начало и в конец

- [x] 1.1 `src/GridView.jsx`: опциональный проп `showFirstLastPageButtons`, проброс `showFirstButton`/`showLastButton` в `slotProps.basePagination` DataGrid - verify with `npm test`
- [x] 1.2 `src/GoogleSearchBar.jsx`: таблица результатов поиска включает `showFirstLastPageButtons` - verify with `npm test`

## 2. Тесты

- [x] 2.1 `src/GridViewPagination.test.jsx`: кнопки видны, неактивны на граничных страницах, переход на первую/последнюю страницу делает запрос с нужным `page` - verify with `npm test`
- [x] 2.2 `src/GoogleSearchBarPagination.test.jsx`: таблица результатов поиска включает кнопки перехода в начало и в конец - verify with `npm test`

## 3. Проверка

- [x] 3.1 `npm test`
- [x] 3.2 `npm run build`
- [x] 3.3 `npx -y @fission-ai/openspec@latest validate --all`

