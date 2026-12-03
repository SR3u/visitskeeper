# Tasks

## 1. Кнопка очистки поисковых полей

- [x] 1.1 `src/GoogleSearchBar.jsx`: `endAdornment` + `XIcon`, `aria-label="Очистить поиск"`, очистка `searchTerm` → `''`, кнопка только если поле непустое — verify with `npm test`
- [x] 1.2 `src/ItemSelect.jsx`: `endAdornment` + `XIcon`, `aria-label="Очистить поиск"`, очистка `inputValue` → `''`, кнопка только если поле непустое — verify with `npm test`

## 2. Многострочная «Заметка» с вертикальным скроллом

- [x] 2.1 `src/ItemEditorDialog.jsx` `production`: `multiline`, `minRows=5`, `maxRows=Infinity`, `overflowY:auto`, `resize:none` — verify with `npm test`
- [x] 2.2 `src/ItemEditorDialog.jsx` `visit`: то же для «Заметка» — verify with `npm test`

## 3. Проверка

- [x] 3.1 `npm test`
- [x] 3.2 `npm run build`
- [x] 3.3 `npx -y @fission-ai/openspec@latest validate --all`

## 4. Доставка

- [x] 4.1 `git commit`, `git push`
- [x] 4.2 `docker-build.sh` в WSL (`sr3u/visitkeeper-front:<timestamp>`)
