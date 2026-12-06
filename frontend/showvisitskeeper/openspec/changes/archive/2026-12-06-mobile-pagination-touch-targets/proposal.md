# Proposal

## Why

На мобильных устройствах кнопки пагинации слишком низкие для комфортного нажатия пальцем, а счётчик строк не выровнен по центру.

## What Changes

- Мобильные кнопки пагинации `GridView` получают достаточную высоту для касания (не менее 44px) и внутренние отступы.
- Счётчик строк `.MuiTablePagination-displayedRows` на мобильных экранах занимает отдельную строку, центрируется по горизонтали и вертикали, не смещается влево/вправо.
- Распорка `.MuiTablePagination-spacer` на мобильных экранах не влияет на компоновку.

## Capabilities

### New Capabilities
- (none)

### Modified Capabilities
- `frontend-search`: мобильная пагинация `GridView` остаётся без переполнения, но кнопки достаточно высокие, счётчик строк по центру.

## Impact

- Затронуты `frontend/showvisitskeeper/src/GridView.jsx`, тесты/верификация `npm test`, `npm run build`, `openspec validate --all`.
- Не затронуты backend и публичный API.
