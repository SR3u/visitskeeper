# Proposal

## Why

Зум в `FullscreenImage` стал плавным (`smooth={false}`, `wheel.step=0.1`, `pinch.step=1`), теперь можно чуть ускорить без возврата к «моментальному» зуму.

## What Changes

- `src/FullscreenImage.jsx`: `wheel.step` `0.1`→`0.15`, `pinch.step` `1`→`1.5`. Остаются `smooth={false}`, `zoomAnimation.animationTime=200`, `minScale=1`, `maxScale=8`. Требования спецификации не меняются.

## Capabilities

### New Capabilities

<!-- none -->

### Modified Capabilities

<!-- none -->

## Impact

- `src/FullscreenImage.jsx`. Backend не меняется.
