# Proposal

## Why

Картинки переведены на локальное хранение бэкенда (`/images/{id}`). Окна редактирования и слияния
должны показывать картинку (или локальный плейсхолдер), а не url/id. Редактирование картинки —
отдельное окно загрузки из файла или по ссылке с drag and drop.

## What Changes

- `imageUtils`: `imageSrc`, `placeholderImageUrl`, `/images/{id}`, upload-from-file / upload-from-url;
  `avatarUrlFix`, `personAvatarUrlFix`, `generalAvatarUrlFix` используют локальный endpoint + локальные плейсхолдеры.
- `ImageField`: в окнах редактирования рядом с картинкой кнопка «Изменить картинку»; картинка или плейсхолдер вместо url/id.
- `ImageChangeDialog`: показывает текущую картинку; кнопки «Загрузить из файла» и «Загрузить по ссылке»; drag and drop (файл или ссылка); загрузка и выбор новой картинки.
- `ItemEditorDialog`: поля «Ссылка на аватар» заменены на `ImageField` для `person`, `venue`, `composition_type`, `composition`, `production`.
- `mergeUtils` / `ItemMergeDialog`: поле картинки `type: 'image'`; рендерится `<img>` или плейсхолдер вместо текста url/id.
- Рендеринг картинок (`FullscreenImage`, `PersonView`, `VenueView`, `CompositionView`, `CompositionTypeView`, `ProductionView`, `ItemViewUtil`, `SelectedItemView`) использует `imageSrc`.
- Vite proxy `/images`.

## Capabilities

### New Capabilities
- `frontend-image-storage`: компоненты изменения картинки, локальные плейсхолдеры, drag and drop, загрузка из файла/по ссылке.

### Modified Capabilities
- `frontend-entity-edit`: окна редактирования показывают картинку + кнопка изменения.
- `frontend-item-view`: слияние показывает картинку/плейсхолдер.
- `frontend-api-client`: `/images` endpoints + `FormData` multipart без `Content-Type: application/json`.

## Impact

Frontend `src/`. Бэкенд-контракт: `avatarUrl` = `/images/{id}` или пусто; `POST /images/upload`, `POST /images/upload-url`, `GET /images/{id}`.
