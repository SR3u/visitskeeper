# Proposal

## Why

Формы фронтенда отправляют незаполненные текстовые поля как пустые строки (`""`). В базе это приводит к значениям, которые визуально пусты, но не равны `null`, из-за чего проверки на отсутствие значения и фильтры работают непредсказуемо.

## What Changes

- При создании и обновлении всех сущностей (`person`, `venue`, `composition_type`, `composition`, `production`, `visit`) пустая или состоящая только из пробелов строка сохраняется как `null`.
- Нормализация выполняется на уровне write-DTO, поэтому действует независимо от клиента и для всех текстовых полей: имён, названий, заметок, ссылок на аватар.
- Непустые строки сохраняются без изменений.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- `item-api`: добавлено требование нормализации пустых строк в `null` при сохранении.

## Impact

- `backend/src/main/java/sr3u/showvisitskeeper/util/Text.java`
- `backend/src/main/java/sr3u/showvisitskeeper/dto/write/*.java`
- `backend/openspec.yaml`
- `backend/src/test/java/sr3u/showvisitskeeper/EntityWriteApiTests.java`
- `backend/src/test/java/sr3u/showvisitskeeper/TextTest.java`
