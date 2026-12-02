# Proposal

## Why

1. Аватар постановки/произведения внутри карточки визита (`productionsView` → `ItemViewUtil.productionView` / `CompositionView`) не открывался во весь экран, хотя это ожидаемо для аватара с собственным изображением. Требование уточняется: аватар постановки (`production.avatarUrl`) и аватар произведения (`composition.avatarUrl`) внутри визита SHALL открывать `FullscreenImage`. Мелкие списки людей (исполнители, посетители, дирижёр, режиссёры, композиторы, `selectableItem`) по-прежнему не затрагиваются.
2. В полноэкранном окне `FullscreenImage` нужен зум картинки с панорамированием.

## What Changes

- `frontend/showvisitskeeper/src/FullscreenImage.jsx`: в диалоге используется `react-zoom-pan-pinch` (`TransformWrapper` + `TransformComponent`):
  - зум колёсиком мыши (десктоп), `wheel.step`; `minScale=1`, `maxScale=8`, `centerOnInit`;
  - зум жестом pinch двумя пальцами (телефон), `pinch.step`;
  - панорамирование перетаскиванием (`panning`): мышью с компьютера и пальцем с телефона; перетаскивание не закрывает окно;
  - кнопка закрытия всегда видна (вне трансформируемой области, `zIndex`, `position:absolute`);
  - клик/тап вне изображения (и вне кнопки закрытия) работает как кнопка закрытия; клик по самому изображению окно не закрывает; `doubleClick` отключён;
  - сохраняются: пустой `src` → без изменений/не кликабельно; открытие по клику/Enter/Space; закрытие кнопкой и Esc; `alt`; `aria-haspopup`/`role="button"`.
- `frontend/showvisitskeeper/src/ItemViewUtil.jsx`: в `productionView` оборачивается `production.avatarUrl`, в `CompositionView` — `composition.avatarUrl`, в `FullscreenImage` (только при наличии изображения). Визит выводит `productionsView`, поэтому затрагивается постановка/произведение внутри визита. `selectableItem` и мелкие списки людей не меняются.
- Зависимость `react-zoom-pan-pinch`.
- Тесты `FullscreenImage.test.jsx` расширены.

## Capabilities

### New Capabilities

<!-- none -->

### Modified Capabilities

- `frontend-item-view`: добавлен зум в окне на весь экран; аватар постановки/произведения внутри визита открывает окно; клик вне изображения закрывает; кнопка закрытия видна.

## Impact

- Затрагиваемые компоненты: `src/FullscreenImage.jsx`, `src/ItemViewUtil.jsx`. Backend не меняется.
- `package.json`: `react-zoom-pan-pinch`.
