# Tasks

## 1. Аватары в карточке визита

- [x] 1.1 `productionView` (`src/ItemViewUtil.jsx`): показывать один аватар — `production.avatarUrl`, иначе `composition.avatarUrl`, иначе ничего — verify with `npm test`
- [x] 1.2 `CompositionView` (`src/ItemViewUtil.jsx`): добавить параметр скрытия аватара произведения; в `productionView` не дублировать аватар произведения — verify with `npm test`
- [x] 1.3 Просмотр на весь экран отображаемого аватара сохраняется (`FullscreenImage`) — verify with `npm test`

## 2. Кликабельное название произведения в окне постановки

- [x] 2.1 `ProductionView` (`src/ProductionView.jsx`): название произведения кликабельно, переход `selectItemC(item.composition.id, 'composition')`, доступно с клавиатуры — verify with `npm test`

## 3. Тесты

- [x] 3.1 Тесты на приоритет аватаров `productionView` (оба есть / только произведение / ни одного) — verify with `npm test`
- [x] 3.2 Тест на переход по названию произведения в `ProductionView` — verify with `npm test`

## 4. Верификация

- [x] 4.1 `npm test` — verify with `npm test`
- [x] 4.2 `npm run build` — verify with `npm run build`
- [x] 4.3 `npx -y @fission-ai/openspec@latest validate --all` — verify with `npx -y @fission-ai/openspec@latest validate --all`
