# Tasks

## 1. Shared form + API

- [x] 1.1 Вынести `initialFormFor`/`buildPayloadForKind` в `itemForm.js`; добавить `mergeItem` в `util.js` — verify with `npm test`
- [x] 1.2 `mergeUtils.js`: поля по `kind`, сравнение (`text`/`entity`/`entityList`/`number`), `cloneValue`, отображение значений, `confirmationCodeMatches` (в `util.js`) — verify with `npm test`

## 2. UI

- [x] 2.1 Кнопка «Слияние» в `ItemEditorDialog` для существующей сущности; `onMerge` — verify with `npm test`
- [x] 2.2 `ItemMergeSearchDialog`: поиск сущностей того же типа; исключение текущей; выбор открывает слияние — verify with `npm test`
- [x] 2.3 `ItemMergeDialog`: левая/правая, все поля, подсветка различий, стрелки переноса, «Оставить левую»/«Отмена»/«Оставить правую» — verify with `npm test`
- [x] 2.4 `ItemMergeConfirmDialog`: код последних 6 символов UUID без дефисов id удаляемой; подтверждение без учёта регистра — verify with `npm test`
- [x] 2.5 Связать с `GoogleSearchBar`: закрытие редактора → поиск → слияние; `mergeEntities`; удаление `removeId` из истории; открытие оставшейся — verify with `npm test`
- [x] 2.6 `ItemDeleteDialog` + `ItemMergeConfirmDialog`: `confirmationCodeMatches` без учёта регистра — verify with `npm test`

## 3. Verification

- [x] 3.1 `npm test`, `npm run build` — verify
- [x] 3.2 OpenSpec `validate --all` — verify
