# Proposal

## Why

Зум в окне `FullscreenImage` был слишком моментальным (большие скачки, без плавности).

## What Changes

- `frontend/showvisitskeeper/src/FullscreenImage.jsx`, `TransformWrapper`:
  - `wheel.step`: `0.2` → `0.1`;
  - `pinch.step`: `5` → `1`;
  - включён `smooth`;
  - `zoomAnimation={{animationTime: 200}}` (раньше передавался несуществующий верхнеуровневый `animationTime`, теперь корректный `zoomAnimation`);
  - исправлены имена колбэков pinch: `onPinchingStart/Stop` → `onPinchStart`/`onPinchStop` (актуальный API `react-zoom-pan-pinch`).
- Поведение зума/панорамирования/закрытия не меняется по сути, только замедляется и сглаживается. Требования спецификации не меняются.

## Capabilities

### New Capabilities

<!-- none -->

### Modified Capabilities

<!-- none — требования не меняются, только параметры плавности/скорости -->

## Impact

- Затрагиваемый компонент: `src/FullscreenImage.jsx`. Backend не меняется.
