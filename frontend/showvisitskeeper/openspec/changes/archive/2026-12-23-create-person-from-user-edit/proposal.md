# Proposal

## Why

После добавления кнопки «+» в окна поиска связанных сущностей она была намеренно скрыта в окне редактирования пользователя (`UserEditDialog`). Пользователи с ролями `WRITE` и `ADMIN` также должны иметь возможность создать нового человека (PERSON) прямо при привязке к учётной записи, не прерывая заполнение формы.

## What Changes

- `src/UserEditDialog.jsx`: принимает `canCreatePerson` (по умолчанию `false`) и `onCreatePerson` (по умолчанию `createAndFetchItem`); передаёт `onCreateEntity` в `ItemSelect` «Соответствующий человек (PERSON)» только при `canCreatePerson`. Созданный человек по «Закрыть и применить» попадает в `handlePersonChange` и сохраняется как `personId` пользователя.
- `src/UserMenu.jsx`: передаёт `canCreatePerson={canWrite}` из `useAuth()` в `UserEditDialog` (редактирование профиля).
- `src/UsersAdminDialog.jsx`: передаёт `canCreatePerson={canWrite}` из `useAuth()` в `UserEditDialog` (создание и редактирование других пользователей).
- `src/UserEditDialogCreatePerson.test.jsx`: тесты отображения «+» для `WRITE`/`ADMIN`, скрытия для `READ`, выбора созданного person и сохранения его `personId`.
- `openspec/specs/frontend-entity-edit/spec.md`: уточняется требование «Создание связанной сущности из окна поиска» для `UserEditDialog`.

## Capabilities

### Modified Capabilities

- `frontend-entity-edit`: требование «Создание связанной сущности из окна поиска» — кнопка «+» в окне редактирования пользователя для `WRITE`/`ADMIN`.

## Impact

Для `READ` поведение не меняется: кнопка «+» в окне редактирования профиля скрыта. Для `WRITE`/`ADMIN` появляется возможность создать `person` через `POST /item/person` без выхода из формы пользователя. API и форматы данных не меняются.
