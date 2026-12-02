# Tasks

## 1. Замедление зума

- [x] 1.1 `wheel.step` `0.2`→`0.1`, `pinch.step` `5`→`1`, `smooth`, `zoomAnimation.animationTime=200` — verify with `npm test`
- [x] 1.2 Исправить `onPinchingStart/Stop` → `onPinchStart`/`onPinchStop`; убрать невалидный верхнеуровневый `animationTime` — verify with `npm run build`

## 2. Верификация

- [x] 2.1 `npm test` — verify with `npm test`
- [x] 2.2 `npm run build` — verify with `npm run build`
- [ ] 2.3 `npx -y @fission-ai/openspec@latest validate --all` — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 3. Архивирование

- [ ] 3.1 `npx -y @fission-ai/openspec@latest archive avatar-zoom-speed --yes` — verify with `npx -y @fission-ai/openspec@latest validate --all`
