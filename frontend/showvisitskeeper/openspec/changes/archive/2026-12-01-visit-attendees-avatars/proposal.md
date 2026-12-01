# Proposal

## Why

В карточке визита (`VisitView`) у исполнителей («Исполнители», `item.artists`) рядом с именем отображается аватар (`Avatar` через `selectableItem(..., person.avatarUrl, true)`), а у посетителей («Посетители», `item.attendees`) аватар не передаётся и не отображается. Это визуальная несогласованность: посетители — тоже люди (`person`) с полем `avatarUrl` в ответе бэкенда (`/item/visit`, `attendees` — `DbList<Person>`).

## What Changes

- В `frontend/showvisitskeeper/src/VisitView.jsx`, в блоке «Посетители», вызов `selectableItem` для посетителя дополняется аргументами `person.avatarUrl` и `forceAvatar = true`, так же как сделано для исполнителей: `selectableItem(person.id, 'person', person.displayName, person.avatarUrl, true)`.
- Аватар посетителя отображается всегда; при отсутствии `avatarUrl` подставляется стандартная заглушка аватара для типа `person` (`personAvatarUrlFix`), как у исполнителей.
- Изменения backend/API не требуются: `attendees` уже приходят как объекты `person` с `avatarUrl`.
- Добавляется тест `frontend/showvisitskeeper/src/VisitViewAttendees.test.jsx`, проверяющий, что для посетителей `selectableItem` вызывается с `avatarUrl` и `forceAvatar`, так же как для исполнителей.

## Capabilities

### New Capabilities

<!-- none -->

### Modified Capabilities

- `frontend-item-view`: для визита посетители отображаются с аватарами, как исполнители.

## Impact

- Затрагиваемый компонент: `frontend/showvisitskeeper/src/VisitView.jsx` (блок «Посетители»).
- Общая функция `selectableItem` (`SelectedItemView.jsx`) не меняется; backend не меняется; `backend/openspec.yaml` не затрагивается.
