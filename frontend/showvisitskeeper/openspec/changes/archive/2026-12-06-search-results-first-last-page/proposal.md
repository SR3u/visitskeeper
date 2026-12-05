# Proposal

## Why

В таблице результатов поиска (серверная пагинация `DataGrid`) доступны только кнопки перехода на предыдущую и следующую страницу. Чтобы добраться до начала или конца длинного списка результатов, пользователю приходится листать страницы по одной. Нужны кнопки перехода в начало и в конец.

## What Changes

- `frontend/showvisitskeeper/src/GridView.jsx`: добавлен опциональный проп `showFirstLastPageButtons` (по умолчанию `false`); при `true` в пагинации `DataGrid` (`slotProps.basePagination`) включаются `showFirstButton` и `showLastButton` — кнопки перехода на первую и последнюю страницу. При серверной пагинации переход на последнюю страницу запрашивает `page = ceil(items / pageSize) - 1`.
- `frontend/showvisitskeeper/src/GoogleSearchBar.jsx`: таблица результатов поиска передаёт `showFirstLastPageButtons`, кнопки появляются в таблице результатов поиска.
- Тесты: `src/GridViewPagination.test.jsx` — наличие кнопок, активность на граничных страницах, переход на первую/последнюю страницу с новым запросом `page`.

## Capabilities

### Modified Capabilities

- `frontend-search`: кнопки перехода в начало и в конец результатов поиска.

## Impact

- `src/GridView.jsx`, `src/GoogleSearchBar.jsx`, новый `src/GridViewPagination.test.jsx`.
- Обновление спецификации `openspec/specs/frontend-search/spec.md`.
- Прочие потребители `GridView` (`ItemSelect`, `ItemViewUtil`) не меняются: проп опционален, по умолчанию поведение прежнее.
