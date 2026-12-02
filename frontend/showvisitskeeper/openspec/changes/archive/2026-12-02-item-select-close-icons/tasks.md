# Tasks

## 1. Диалог выбора сущностей (`ItemSelect`)

- [x] 1.1 Кнопка «Закрыть и отменить» — значок-крестик в левом верхнем углу окна; поведение отмены без изменений — verify with `npm test`
- [x] 1.2 Кнопка «Закрыть и применить» — значок-галочка в правом верхнем углу окна; применяет черновик через `onChange` — verify with `npm test`
- [x] 1.3 Убрать текстовые кнопки внизу; сохранить доступное имя (aria-label) и всплывающую подсказку; счётчик «Выбрано: N» остаётся в шапке — verify with `npm test`

## 2. Проверка

- [x] 2.1 `npm test` и `npm run build` — verify with `npm test && npm run build`
- [x] 2.2 `npx -y @fission-ai/openspec@latest validate --all`
