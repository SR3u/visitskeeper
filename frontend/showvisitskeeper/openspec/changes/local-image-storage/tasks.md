# Tasks

## 1. Image components

- [x] 1.1 `ImageField` — картинка/плейсхолдер + «Изменить картинку» — verify with `npm test`
- [x] 1.2 `ImageChangeDialog` — текущая картинка, «Загрузить из файла», «Загрузить по ссылке», drag and drop — verify with `npm test`
- [x] 1.3 `imageUtils` — `/images/{id}`, локальные плейсхолдеры, upload helpers — verify with `npm test`

## 2. Editor + merge

- [x] 2.1 `ItemEditorDialog`: `avatarUrl` URL-поля → `ImageField` — verify with `npm test`
- [x] 2.2 `mergeUtils` + `ItemMergeDialog`: `type: 'image'`, `<img>`/плейсхолдер — verify with `npm test`

## 3. Rendering + API

- [x] 3.1 `FullscreenImage` + views + `avatarUrlFix` → `imageSrc`, локальные плейсхолдеры
- [x] 3.2 `apiFetch` multipart (`FormData` без JSON Content-Type)
- [x] 3.3 Vite proxy `/images`

## 4. Verification

- [x] 4.1 `npm test`
- [x] 4.2 `npm run build`
