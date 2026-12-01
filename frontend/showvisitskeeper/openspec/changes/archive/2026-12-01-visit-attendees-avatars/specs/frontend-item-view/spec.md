# Spec Delta

## ADDED Requirements

### Requirement: Аватары посетителей визита
UI SHALL отображать у посетителей визита (`attendees`) аватар так же, как у исполнителей (`artists`): вызывать `selectableItem(person.id, 'person', person.displayName, person.avatarUrl, true)`.

#### Scenario: У посетителя есть avatarUrl
- **WHEN** визит отображается, и у посетителя задан `avatarUrl`
- **THEN** рядом с именем посетителя отображается аватар с этим изображением

#### Scenario: У посетителя нет avatarUrl
- **WHEN** визит отображается, и у посетителя не задан `avatarUrl`
- **THEN** отображается аватар со стандартной заглушкой для типа `person`, как у исполнителей
