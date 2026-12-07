# Spec Delta

## Purpose

Проверка ролей пользователей на backend для всех изменяющих данные endpoint'ов.

## MODIFIED Requirements

### Requirement: Редактирование себя
Пользователь с ролью `WRITE` или `ADMIN` SHALL иметь возможность `PUT /auth/me` редактировать собственные `username`, `password`, `personId`. Роль при саморедактировании SHALL NOT изменяться. Пользователи с ролью `READ` SHALL NOT менять данные через `PUT /auth/me`; API отвечает `403`.

#### Scenario: Смена пароля
- **WHEN** пользователь с ролью `WRITE` отправляет `PUT /auth/me` с непустым `password`
- **THEN** последующий `POST /auth/login` работает с новым паролем

#### Scenario: Выбор соответствующего PERSON
- **WHEN** пользователь отправляет `PUT /auth/me` с `personId` существующего человека или `null`
- **THEN** сохранённое `personId` обновляется

#### Scenario: Нельзя повысить себе роль
- **WHEN** пользователь с ролью `WRITE` отправляет `PUT /auth/me` с `role: "ADMIN"`
- **THEN** роль пользователя не изменяется

#### Scenario: READ не может редактировать себя
- **WHEN** пользователь с ролью `READ` отправляет `PUT /auth/me`
- **THEN** API отвечает `403`

## ADDED Requirements

### Requirement: Проверка ролей на изменение данных
Все REST endpoint'ы, которые меняют данные в базе данных, SHALL проверять роль пользователя на backend: `WRITE` или `ADMIN`; endpoint'ы управления пользователями, бэкапами и другие admin-only endpoint'ы SHALL требовать `ADMIN`. Недостаточно проверки на frontend.

#### Scenario: WRITE может менять данные
- **WHEN** пользователь с ролью `WRITE` отправляет `POST`/`PUT`/`DELETE` на `/item/{kind}` или загружает картинку
- **THEN** API отвечает как при обычном изменении

#### Scenario: READ не может менять данные
- **WHEN** пользователь с ролью `READ` отправляет `POST`/`PUT`/`DELETE`, меняющий данные в базе
- **THEN** API отвечает `403`

#### Scenario: ADMIN-only
- **WHEN** пользователь с ролью `WRITE` обращается к `/auth/users` или `/admin/**`
- **THEN** API отвечает `403`
