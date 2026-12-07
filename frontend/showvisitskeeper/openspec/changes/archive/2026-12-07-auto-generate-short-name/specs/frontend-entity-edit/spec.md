# Spec Delta

## ADDED Requirements

### Requirement: Автоматическая генерация short name из full name
UI SHALL в формах создания и редактирования при окончании заполнения `fullName` вычислять `shortName` по формуле
`shortName = removeWhitespacesAndPunctuation(toLower(fullName))`, если `shortName` ещё не задан непустым значением.
Непустое `shortName`, загруженное с backend или заданное пользователем, SHALL NOT быть перезаписано.
Функция `removeWhitespacesAndPunctuation` SHALL удалять пробельные символы и знаки пунктуации; `toLower` SHALL приводить строку к нижнему регистру.

#### Scenario: Короткое имя пустое
- **WHEN** `fullName` после заполнения теряет фокус, а `shortName` не задан
- **THEN** `shortName` вычисляется по указанной формуле

#### Scenario: Короткое имя задано пользователем
- **WHEN** `fullName` теряет фокус, а пользователь уже задал непустое `shortName`
- **THEN** `shortName` не изменяется

#### Scenario: Короткое имя загружено с backend
- **WHEN** редактируется сущность с непустым `shortName`, загруженным с backend
- **THEN** `shortName` не изменяется

#### Scenario: Преобразование
- **WHEN** `fullName` содержит заглавные буквы, пробелы и знаки пунктуации
- **THEN** `shortName` содержит строчные буквы без пробельных символов и знаков пунктуации
