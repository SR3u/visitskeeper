# Tasks

## 1. Код

- [x] 1.1 `src/VisitView.jsx`: убрать главный аватар из шапки визита — verify with `npm test`
- [x] 1.2 `src/VisitView.jsx`: убрать `item.composition?.type?.avatarUrl` у площадки `[venue]` — verify with `npm test`
- [x] 1.3 `src/ItemViewUtil.jsx`: убрать `composition?.type?.avatarUrl` у `[ТИП]` — verify with `npm test`
- [x] 1.4 `src/ItemViewUtil.jsx` `productionView`: `CardMedia`→`Avatar variant="rounded"`, стиль `ProductionView`, размер 128x128 — verify with `npx vitest run src/ItemViewUtilProductionView.test.jsx src/FullscreenImage.test.jsx`
- [x] 1.5 `src/VenueView.jsx`: единый стиль аватара внутри `FullscreenImage`, размер сохранён — verify with `npm test`

## 2. Проверка

- [x] 2.1 `npm test` — verify with `npm test`
- [x] 2.2 `npm run build` — verify with `npm run build`
- [x] 2.3 `npx -y @fission-ai/openspec@latest validate --all`

## 3. Доставка

- [x] 3.1 `git commit`, `git push`
- [x] 3.2 `docker-build.sh` в WSL (`sr3u/visitkeeper-front:<timestamp>`)
