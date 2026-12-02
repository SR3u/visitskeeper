# Proposal

## Why

В карточке визита (`VisitView`) аватар отображался отдельно в шапке визита (по `item.composition?.avatarUrl`) и дублировал аватар постановки внутри `productionView`. Кроме того, аватар площадки брался из `item.composition?.type?.avatarUrl`, а у типа произведения `[ТИП]` показывался `composition.type.avatarUrl`. Аватары внутри `FullscreenImage` имели разные стили (`CardMedia` без скругления/рамки/тени, `Avatar` с `borderRadius: 2` и `borderColor: 'divider'`), в то время как эталонный стиль задан в `ProductionView.jsx`.

## What Changes

- `frontend/showvisitskeeper/src/VisitView.jsx`:
  - убрать отдельный главный аватар из шапки визита (`item.composition?.avatarUrl`); аватар отображается внутри `productionView`;
  - убрать `item.composition?.type?.avatarUrl` из вызова `selectableItem` для площадки `[venue]`.
- `frontend/showvisitskeeper/src/ItemViewUtil.jsx`:
  - `CompositionView`: убрать `composition?.type?.avatarUrl` у `[ТИП]` (`composition_type`);
  - `productionView`: аватар постановки/произведения `CardMedia` → `Avatar variant="rounded"`, стиль как в `ProductionView`, размер сохранён (128x128); приоритет `production.avatarUrl` ?? `composition.avatarUrl` сохранён.
- `frontend/showvisitskeeper/src/VenueView.jsx`: аватар `Avatar` внутри `FullscreenImage` приведён к стилю `ProductionView`, размер сохранён.
- `ProductionView.jsx` остаётся эталоном стиля.

## Capabilities

### Modified Capabilities
- `frontend-item-view`: аватар визита перенесён внутрь `productionView`; убраны аватары площадки и типа произведения; единый стиль аватаров внутри `FullscreenImage`; `CardMedia`→`Avatar variant="rounded"` для аватара постановки; `_type="visit"` больше не имеет отдельного главного аватара.

## Impact

- `src/VisitView.jsx`, `src/ItemViewUtil.jsx`, `src/VenueView.jsx`.
- Спецификация `openspec/specs/frontend-item-view/spec.md`.
- Поведение `selectableItem` для `venue` и `composition_type` внутри визита.
