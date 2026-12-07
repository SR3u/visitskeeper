# Proposal

## Why

Администратору нужен быстрый вход в настройки сервера из меню пользователя. Пользователю, которому
сопоставлен `PERSON`, нужен быстрый переход к собственной карточке человека в основном окне.

## What Changes

- `UserMenu`: в верхней части меню показывать сопоставленный `PERSON`, если задан `personId`.
- `UserMenu`: иконка пункта `PERSON` использует `avatarUrl`; текст выбирается как `fullName`,
  затем `shortName`, затем `id`. Нажатие открывает `PERSON` через существующую навигацию.
- `UserMenu`: добавить пункт «Настройки сервера» только для роли `ADMIN`.
- `ServerSettingsDialog`: новое окно настроек сервера, открываемое из `UserMenu`.
- `GoogleSearchBar`: передать `UserMenu` обработчик открытия `PERSON`, использующий текущий `selectItem`.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- `frontend-auth`: пункт `PERSON`, доступность настроек сервера только `ADMIN`, переход к `PERSON`.
- `frontend-settings`: окно настроек сервера.

## Impact

Frontend-компоненты `src/UserMenu.jsx`, `src/GoogleSearchBar.jsx`, `src/ServerSettingsDialog.jsx`; тесты
`src/UserMenu.test.jsx`. Изменений backend API и контроллеров нет.
