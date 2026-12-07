# Proposal

## Why

При создании и редактировании сущностей короткое имя часто можно однозначно получить из полного имени.
Автозаполнение снижает ручную работу, но не должно перезаписывать значение, уже заданное пользователем
или загруженное с backend.

## What Changes

- `ItemEditorDialog`: при окончании заполнения `fullName` (`onBlur`) вычислять `shortName`, если `shortName`
  ещё не задан непустым значением.
- `itemForm`: `shortName = removeWhitespacesAndPunctuation(toLower(fullName))`.
- Добавить `toLower`, `removeWhitespacesAndPunctuation`, `shortNameFromFullName`.
- Не перезаписывать непустой `shortName`, загруженный с backend или изменённый пользователем.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- `frontend-entity-edit`: автоматическая генерация `shortName` из `fullName` в формах создания и редактирования.

## Impact

Frontend `src/ItemEditorDialog.jsx`, `src/itemForm.js`; тесты форм. Backend-контракты не меняются.
