# Tasks

## 1. Реализация

- [x] 1.1 Создать `src/FullscreenImage.jsx`: клонирование дочернего элемента с `onClick`/`onKeyDown`, `cursor: pointer`, `role="button"`, `tabIndex`, открытие полноэкранного `Dialog`, закрытие кнопкой/Esc, пустой `src` — без изменений — verify with `npm test`
- [x] 1.2 `src/PersonView.jsx`: обернуть главный аватар (мобильный и десктопный) в `FullscreenImage src={item?.avatarUrl}` — verify with `npm test`
- [x] 1.3 `src/VenueView.jsx`: обернуть аватар площадки в `FullscreenImage src={item.avatarUrl}` — verify with `npm test`
- [x] 1.4 `src/VisitView.jsx`: обернуть аватар постановки в шапке в `FullscreenImage src={avatarUrl}` (только главный аватар, не мелкие списки) — verify with `npm test`
- [x] 1.5 `src/ProductionView.jsx`: обернуть аватар постановки в `FullscreenImage src={avatarUrl}` — verify with `npm test`
- [x] 1.6 `src/CompositionView.jsx`: обернуть аватар произведения (мобильный и десктопный) в `FullscreenImage src={item?.avatarUrl}` — verify with `npm test`
- [x] 1.7 `src/CompositionTypeView.jsx`: обернуть аватар типа произведения (мобильный и десктопный) в `FullscreenImage src={item?.avatarUrl}` — verify with `npm test`
- [x] 1.8 НЕ менять мелкие списки: `SelectedItemView.selectableItem`, `ItemViewUtil`, `GridView`, дирижёр/исполнители/посетители/режиссёры/композиторы — verify with `npx vitest run src/VisitViewAttendees.test.jsx`
- [x] 1.9 Добавить тест `src/FullscreenImage.test.jsx` — verify with `npx vitest run src/FullscreenImage.test.jsx`

## 2. Верификация

- [x] 2.1 `npm test` — verify with `npm test`
- [x] 2.2 `npm run build` — verify with `npm run build`
- [x] 2.3 `npx -y @fission-ai/openspec@latest validate --all` — verify with `npx -y @fission-ai/openspec@latest validate --all`

## 3. Архивирование

- [x] 3.1 Перенести change в `openspec/changes/archive/2026-12-02-avatar-fullscreen` — verify with `npx -y @fission-ai/openspec@latest validate --all`
