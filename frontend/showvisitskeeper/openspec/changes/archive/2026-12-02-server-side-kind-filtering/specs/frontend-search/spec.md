# Spec Delta

## MODIFIED Requirements

### Requirement: Глобальный поиск
UI SHALL выполнять глобальный поиск через `GET /search/json?s=<text>&page=<page>&pageSize=<size>` и отображать совпадения в DataGrid. `ItemSelect` SHALL передавать `item_types_order` (`kind`) для фильтрации по типу на сервере.

#### Scenario: Поиск по введённому тексту
- **WHEN** пользователь вводит текст в поле поиска и запрос выполняется
- **THEN** API запрашивает совпадения по параметрам `s`, `page` и `pageSize`

#### Scenario: Дефолтная страница результатов
- **WHEN** пользователь выполняет первый поиск без явных параметров пагинации
- **THEN** запрос выполняется с `page=0` и `pageSize=25`

#### Scenario: Отображение результатов
- **WHEN** поиск вернул совпадения
- **THEN** UI отображает список в DataGrid с колонками `searchResultName` и `translatedType`
