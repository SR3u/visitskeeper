# Proposal

## Why

В окне визита (карточка постановки внутри визита, `productionsView` → `productionView`) сейчас одновременно отображаются аватар постановки (`production.avatarUrl`) и аватар произведения (`composition.avatarUrl`). Когда у постановки и у произведения оба заданы, вёрстка «кривая» (двойные картинки, вложенные карточки). Нужно показывать один аватар по фиксированному приоритету.

Кроме того, в окне постановки (`ProductionView`) название произведения отображается как обычный текст; пользователю нужен переход к произведению по клику.

## What Changes

- `productionView` (`ItemViewUtil.jsx`, карточка постановки внутри визита): отображать **один** аватар.
  - Если у постановки задан `production.avatarUrl`, показывать его **вместо** аватара произведения.
  - Иначе, если у произведения задан `composition.avatarUrl`, показывать аватар произведения.
  - Если нет ни того, ни другого, аватар **не показывать**.
  - Аватар произведения не дублируется во вложенной `CompositionView`.
- `ProductionView` (окно постановки): название произведения (`item.composition.displayName`) становится кликабельным; по нажатию выполняется переход к произведению `selectItemC(composition.id, 'composition')`.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `frontend-item-view`: приоритет аватара постановки над аватаром произведения в карточке визита; один аватар вместо двух; кликабельное название произведения в окне постановки.

## Impact

- `frontend/showvisitskeeper/src/ItemViewUtil.jsx` — `productionView`, `CompositionView`.
- `frontend/showvisitskeeper/src/ProductionView.jsx` — кликабельное название произведения.
- Спека `frontend-item-view`. Бэкенд и `openspec.yaml` не затрагиваются. **BREAKING**-изменений нет.
