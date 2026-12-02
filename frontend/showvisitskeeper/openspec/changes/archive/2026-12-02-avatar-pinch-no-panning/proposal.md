# Proposal

## Why

На телефоне при pinch-зуме увеличение идёт с нормальной скоростью, а уменьшение — медленно. В `react-zoom-pan-pinch` `pinch.allowPanning` по умолчанию `true`: во время pinch **одновременно применяется панорамирование** (`panX`/`panY` от движения центра касаний + `scaleDiff`, `getMouseBoundedPosition` с `limitToBounds`). При уменьшении (пальцы сводятся вместе, `newScale < scale`, `scaleDiff > 1`, содержимое «расползается» обратно) это влияет на восприятие скорости. Для жеста «зум двумя пальцами» панорамирование во время pinch не нужно (панорамирование одним пальцем остаётся отдельно).

## What Changes

- `src/FullscreenImage.jsx`: `pinch={{step: 1.5, allowPanning: false}}`. Во время pinch `setState(newScale, x, y)` без добавления `panX`/`panY`. Однопальцевое панорамирование (`panning`) не меняется. `smooth={false}`, `wheel.step=0.15`, `pinch.step=1.5`, `zoomAnimation`, `minScale=1`, `maxScale=8` сохраняются. Требования спецификации не меняются.

## Capabilities

### New Capabilities

<!-- none -->

### Modified Capabilities

<!-- none -->

## Impact

- `src/FullscreenImage.jsx`. Backend не меняется.

## Ограничение проверки

В jsdom/автотестах нельзя эмулировать реальный двухпальцевый pinch; требуется проверка на телефоне. Математика `calculatePinchZoom` симметрична для зума in/out; источником асимметрии остаётся `pinch.allowPanning` (убирается) и `minScale=1` (уменьшение не ниже 1).
