# Proposal

## Why

Backend API дополнен эндпоинтами создания и обновления сущностей (`POST /item/{kind}`, `PUT /item/{kind}?id=<uuid>`),
однако frontend не умеет редактировать существующие сущности и создавать новые.

## What Changes

- UI редактирования: экраны существующих сущностей дополняются кнопкой «Изменить», открывающей форму редактирования.
- UI создания: кнопка «+» в правом верхнем углу AppBar открывает выпадающее меню с типами создаваемых сущностей.
- Редактор: вложенные сущности (площадка, постановка, произведение, тип, люди) выбираются через поиск.

## Capabilities

### New Capabilities
- `frontend-entity-edit`: создание и редактирование сущностей через UI.

### Modified Capabilities
- `frontend-api-client`: клиент получает write-методы создания и обновления.

## Impact

- `frontend/showvisitskeeper/src/util.js`, `BackendApiConfig.js`, `GoogleSearchBar.jsx`, `SelectedItemView.jsx`, view components
- новые компоненты: `ItemEditorDialog.jsx`, `ItemSelect.jsx`, `ItemTypeMenu.jsx`
