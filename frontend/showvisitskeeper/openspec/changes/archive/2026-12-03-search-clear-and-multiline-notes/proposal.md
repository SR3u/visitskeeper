# Proposal

## Why

В поисковых текстовых полях не было быстрого сброса введённого запроса. Поле «Заметка» на экранах создания/редактирования было однострочным и не позволяло просматривать длинный текст со скроллом.

## What Changes

- Поисковые текстовые поля: внутри справа показывается кнопка очистки в виде крестика (`XIcon`), когда поле непустое; нажатие очищает поле и повторяет поиск с пустым запросом; при пустом поле кнопка скрыта.
  - `frontend/showvisitskeeper/src/GoogleSearchBar.jsx` (глобальный поиск);
  - `frontend/showvisitskeeper/src/ItemSelect.jsx` (поле `Поиск …` в диалоге выбора сущностей).
- `frontend/showvisitskeeper/src/ItemEditorDialog.jsx`: поле `Заметка` (`notes`) на экранах создания и редактирования (`production`, `visit`) становится многострочным (`multiline`, `minRows=5`, `maxRows=Infinity`) с вертикальным скроллом при переполнении.

## Capabilities

### Modified Capabilities
- `frontend-search`: кнопка очистки поискового поля.
- `frontend-entity-edit`: многострочное «Заметка» с вертикальным скроллом.

## Impact

- `src/GoogleSearchBar.jsx`, `src/ItemSelect.jsx`, `src/ItemEditorDialog.jsx`.
- Спецификации `openspec/specs/frontend-search/spec.md`, `openspec/specs/frontend-entity-edit/spec.md`.
