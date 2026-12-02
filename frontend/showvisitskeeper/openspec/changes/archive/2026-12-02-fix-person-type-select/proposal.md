# Proposal

## Why

В окне создания/редактирования человека (`ItemEditorDialog`, kind `person`) поле «Тип» не даёт выбрать значение: список открывается, но пункты не кликаются, значение остаётся `COMPOSER` (композитор). Корень проблемы — в Material UI 7 `TextField select` использует непривязанный `Select`, который принимает дочерние `MenuItem`, а не сырые `<option>`. Сырые `<option>` не получают `onClick`-обработчик выбора от MUI, поэтому `onChange` не вызывается и состояние не меняется.

## What Changes

- `ItemEditorDialog.jsx`: заменить `<option>` на `MenuItem` в селекторе типа человека; импортировать `MenuItem` из `@mui/material`. Сохраняемое значение `type` (COMPOSER/CONDUCTOR/ACTOR/DIRECTOR/FAMILY/OTHER) не меняется.
- `ItemSelect.jsx` (похожий потенциальный баг): защитить `selectedItems` от `undefined`/`null`/не-массива — раньше `selectedItems.filter(...)` мог упасть, хотя `.map`/`.length` уже были опциональны. Поведение при переданном массиве не меняется.
- Добавить регрессионный тест `ItemEditorDialogPersonType.test.jsx`: все пункты типа кликабельны, выбор сохраняется в `type`, по умолчанию COMPOSER, текущий тип сохраняется при редактировании.

## Capabilities

### New Capabilities

### Modified Capabilities

- `frontend-entity-edit`: добавить явное требование о выборе типа человека в форме редактирования.

## Impact

- Компоненты: `ItemEditorDialog`, `ItemSelect`.
- Тесты: новый `src/ItemEditorDialogPersonType.test.jsx`.
- API/бэкенд не затрагиваются. Изменений в публичном контракте нет. **BREAKING** отсутствует.
