# Tasks

## 1. Исправление бага

- [x] 1.1 `ItemEditorDialog.jsx`: заменить `<option>` на `MenuItem` в селекторе «Тип» человека; импорт `MenuItem` — verify with `npx vitest run src/ItemEditorDialogPersonType.test.jsx`
- [x] 1.2 `ItemSelect.jsx`: защитить `selectedItems` от `undefined`/`null`/не-массива (`selected`), заменить незащищённые `.filter` — verify with `npm test`

## 2. Регрессионные тесты

- [x] 2.1 `ItemEditorDialogPersonType.test.jsx`: все пункты типа кликабельны; выбор сохраняется в `type` — verify with `npx vitest run src/ItemEditorDialogPersonType.test.jsx`
- [x] 2.2 `ItemEditorDialogPersonType.test.jsx`: по умолчанию `COMPOSER` при создании; текущий тип при редактировании — verify with `npm test`

## 3. Проверка

- [x] 3.1 `npm test` — verify with `npm test`
- [x] 3.2 `npm run build` — verify with `npm run build`
- [x] 3.3 `npx -y @fission-ai/openspec@latest validate --all` — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 4. OpenSpec

- [x] 4.1 Создать change `fix-person-type-select` (proposal + delta `frontend-entity-edit` + tasks)
- [x] 4.2 Archive — переместить в `openspec/changes/archive/2026-12-02-fix-person-type-select/`
