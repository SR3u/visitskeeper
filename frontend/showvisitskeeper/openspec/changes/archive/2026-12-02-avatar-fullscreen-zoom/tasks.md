# Tasks

## 1. Произведение/постановка внутри визита

- [x] 1.1 `src/ItemViewUtil.jsx` `productionView`: обернуть `production.avatarUrl` в `FullscreenImage` — verify with `npx vitest run src/FullscreenImage.test.jsx`
- [x] 1.2 `src/ItemViewUtil.jsx` `CompositionView`: обернуть `composition.avatarUrl` в `FullscreenImage` — verify with `npx vitest run src/FullscreenImage.test.jsx`
- [x] 1.3 `selectableItem`, мелкие списки людей (исполнители/посетители/дирижёр/режиссёры/композиторы) не меняются — verify with `npx vitest run src/FullscreenImage.test.jsx src/VisitViewAttendees.test.jsx`

## 2. Зум в `FullscreenImage`

- [x] 2.1 Подключить `react-zoom-pan-pinch`; `TransformWrapper` + `TransformComponent` — verify with `npm run build`
- [x] 2.2 Зум колёсиком мыши (десктоп) + pinch двумя пальцами (телефон); `minScale=1`, `maxScale=8` — verify with `npm test`
- [x] 2.3 Панорамирование перетаскиванием (мышь/палец); перетаскивание не закрывает окно — verify with `npm test`
- [x] 2.4 Кнопка закрытия всегда видна, вне трансформируемой области — verify with `npx vitest run src/FullscreenImage.test.jsx`
- [x] 2.5 Клик/тап вне изображения = закрытие; клик по изображению не закрывает; закрытие кнопкой/Esc сохраняется — verify with `npx vitest run src/FullscreenImage.test.jsx`
- [x] 2.6 Расширить тесты `src/FullscreenImage.test.jsx` — verify with `npx vitest run src/FullscreenImage.test.jsx`

## 3. Верификация

- [x] 3.1 `npm test` — verify with `npm test`
- [x] 3.2 `npm run build` — verify with `npm run build`
- [ ] 3.3 `npx -y @fission-ai/openspec@latest validate --all` — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 4. Архивирование

- [ ] 4.1 `npx -y @fission-ai/openspec@latest archive avatar-fullscreen-zoom --yes` — verify with `npx -y @fission-ai/openspec@latest validate --all`
