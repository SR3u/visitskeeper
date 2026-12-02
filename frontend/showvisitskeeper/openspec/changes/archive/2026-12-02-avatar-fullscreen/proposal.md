# Proposal

## Why

Аватар сущности в карточке отображается маленьким; пользователю неудобно рассматривать картинку. Нужно по клику на аватар открывать картинку в окне на весь экран. Требование применяется только к главному аватару карточки сущности; во вложенных мелких списках (исполнители, посетители, дирижёр, режиссёры, композиторы и т.д.) аватары не изменяются.

## What Changes

- Новый переиспользуемый компонент `frontend/showvisitskeeper/src/FullscreenImage.jsx`, оборачивающий аватар/картинку: по клику (и по Enter/Space с клавиатуры) открывает картинку в полноэкранном окне (MUI `Dialog` `fullScreen`) с чёрным фоном, вписанной картинкой (`object-fit: contain`), кнопкой закрытия и закрытием по Esc; если реального изображения нет (`src` пуст), дочерний элемент рендерится без изменений и не кликабелен.
- Главный аватар карточки сущности оборачивается в `FullscreenImage`; показывается только при наличии собственного `avatarUrl` (или `item.avatarUrl` / `item.composition.avatarUrl`, откуда берётся аватар):
  - `PersonView.jsx` (аватар person, мобильная и десктопная раскладка);
  - `VenueView.jsx` (аватар venue);
  - `VisitView.jsx` (аватар постановки `item.composition.avatarUrl` в шапке визита);
  - `ProductionView.jsx` (`item.avatarUrl` или `item.composition.avatarUrl`);
  - `CompositionView.jsx` (`item.avatarUrl`, мобильная и десктопная раскладка);
  - `CompositionTypeView.jsx` (`item.avatarUrl`, мобильная и десктопная раскладка).
- Мелкие списки НЕ изменяются: `SelectedItemView.selectableItem`, аватары исполнителей/посетителей/дирижёра/режиссёров/композиторов, `ItemViewUtil` (`productionsView`, `compositionsView`, `productionView`, `CompositionView`), `GridView`.
- Изменения backend/API не требуются; `backend/openspec.yaml` не затрагивается.
- Добавляется тест `frontend/showvisitskeeper/src/FullscreenImage.test.jsx`.

## Capabilities

### New Capabilities

<!-- none -->

### Modified Capabilities

- `frontend-item-view`: главный аватар карточки сущности кликабелен и открывает картинку на весь экран; аватары во вложенных списках — нет.

## Impact

- Затрагиваемые компоненты: `src/FullscreenImage.jsx` (новый), `src/PersonView.jsx`, `src/VenueView.jsx`, `src/VisitView.jsx`, `src/ProductionView.jsx`, `src/CompositionView.jsx`, `src/CompositionTypeView.jsx`.
- Backend не меняется.
