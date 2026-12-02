# Tasks

## 1. Диалог выбора сущностей (`ItemSelect`)

- [x] 1.1 Добавить локальный черновик выбора внутри диалога; снимок текущего значения при открытии — verify with `npm test`
- [x] 1.2 Кнопка «Закрыть и применить» применяет черновик через `onChange`; кнопка «Закрыть и отменить», крестик, Escape и клик вне окна закрывают без применения — verify with `npm test`
- [x] 1.3 Счётчик «Выбрано: N» в шапке диалога, обновляется при изменении выбора — verify with `npm test`
- [x] 1.4 Клик по сущности переключает выбор (добавить/удалить); для одиночного поля клик по другой заменяет выбор, клик по выбранной снимает выбор — verify with `npm test`
- [x] 1.5 Короткое всплывающее уведомление: галочка + «Добавлено» при добавлении; крестик/корзина + «Удалено» при удалении; автоскрытие — verify with `npm test`
- [x] 1.6 Визуальная отметка выбранных сущностей в списке результатов — verify with `npm test`

## 2. `GridView`

- [x] 2.1 Проброс `getRowClassName` и `sx` для подсветки строк — verify with `npm test`

## 3. Проверка

- [x] 3.1 Юнит-тесты `src/ItemSelect.test.jsx` на новые сценарии — verify with `npx vitest run src/ItemSelect.test.jsx`
- [x] 3.2 Полный прогон `npm test` и сборка `npm run build` — verify with `npm test && npm run build`
- [x] 3.3 Валидация OpenSpec `npx -y @fission-ai/openspec@latest validate --all`
