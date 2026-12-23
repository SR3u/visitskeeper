import React from 'react';
import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import {beforeEach, expect, test, vi} from 'vitest';
import UserEditDialog from './UserEditDialog';
import {ThemeProvider} from './ThemeContext';
import {createUser, updateMe, updateUser} from './auth';

vi.mock('./auth', () => ({
    ROLES: ['READ', 'WRITE', 'ADMIN'],
    createUser: vi.fn(async () => ({})),
    updateMe: vi.fn(async () => ({})),
    updateUser: vi.fn(async () => ({})),
}));

vi.mock('./util', async (importOriginal) => ({
    ...(await importOriginal()),
    fetchItem: vi.fn(async () => null),
}));

vi.mock('./ItemSelect', () => ({
    default: () => null,
}));

const renderDialog = (props) => render(
    <ThemeProvider>
        <UserEditDialog open onClose={() => {}} {...props}/>
    </ThemeProvider>
);

const PASSWORD_LABEL = 'Пароль';
const CONFIRMATION_LABEL = 'Подтверждение пароля';
const SAVE_BUTTON = 'Сохранить';

// MUI добавляет в label обязательный знак «*» (aria-hidden), поэтому матчим по началу строки.
const field = (label) => screen.getByLabelText(new RegExp('^' + label));

beforeEach(() => {
    vi.clearAllMocks();
});

test('создание пользователя: совпадающее подтверждение пароля отправляет форму', async () => {
    renderDialog({user: null});

    fireEvent.change(field('Логин'), {target: {value: 'newuser'}});
    fireEvent.change(field(PASSWORD_LABEL), {target: {value: 'secret123'}});
    fireEvent.change(field(CONFIRMATION_LABEL), {target: {value: 'secret123'}});
    fireEvent.click(screen.getByRole('button', {name: SAVE_BUTTON}));

    await waitFor(() => expect(createUser).toHaveBeenCalledTimes(1));
    expect(createUser).toHaveBeenCalledWith(expect.objectContaining({
        username: 'newuser',
        password: 'secret123',
    }));
});

test('создание пользователя: несовпадающее подтверждение пароля блокирует отправку', async () => {
    renderDialog({user: null});

    fireEvent.change(field('Логин'), {target: {value: 'newuser'}});
    fireEvent.change(field(PASSWORD_LABEL), {target: {value: 'secret123'}});
    fireEvent.change(field(CONFIRMATION_LABEL), {target: {value: 'secret124'}});
    fireEvent.click(screen.getByRole('button', {name: SAVE_BUTTON}));

    expect(await screen.findByText('Пароли не совпадают')).toBeInTheDocument();
    expect(createUser).not.toHaveBeenCalled();
});

test('создание пользователя: совпадение точное (регистр и пробелы важны)', async () => {
    renderDialog({user: null});

    fireEvent.change(field('Логин'), {target: {value: 'newuser'}});
    fireEvent.change(field(PASSWORD_LABEL), {target: {value: 'Secret123'}});
    fireEvent.change(field(CONFIRMATION_LABEL), {target: {value: 'secret123'}});
    fireEvent.click(screen.getByRole('button', {name: SAVE_BUTTON}));

    expect(await screen.findByText('Пароли не совпадают')).toBeInTheDocument();
    expect(createUser).not.toHaveBeenCalled();
});

test('создание пользователя: пустое подтверждение пароля блокирует отправку', async () => {
    renderDialog({user: null});

    fireEvent.change(field('Логин'), {target: {value: 'newuser'}});
    fireEvent.change(field(PASSWORD_LABEL), {target: {value: 'secret123'}});
    fireEvent.click(screen.getByRole('button', {name: SAVE_BUTTON}));

    await waitFor(() => expect(createUser).not.toHaveBeenCalled());
});

test('редактирование пользователя: без изменения пароля пустые поля сохраняются', async () => {
    renderDialog({user: {id: 'u1', username: 'bob', role: 'READ'}, isSelf: false});

    fireEvent.click(screen.getByRole('button', {name: SAVE_BUTTON}));

    await waitFor(() => expect(updateUser).toHaveBeenCalledTimes(1));
    const changes = updateUser.mock.calls[0][1];
    expect(changes).not.toHaveProperty('password');
});

test('редактирование пользователя: смена пароля с несовпадающим подтверждением блокирует отправку', async () => {
    renderDialog({user: {id: 'u1', username: 'bob', role: 'READ'}, isSelf: false});

    fireEvent.change(field(PASSWORD_LABEL), {target: {value: 'newpass1'}});
    fireEvent.change(field(CONFIRMATION_LABEL), {target: {value: 'newpass2'}});
    fireEvent.click(screen.getByRole('button', {name: SAVE_BUTTON}));

    expect(await screen.findByText('Пароли не совпадают')).toBeInTheDocument();
    expect(updateUser).not.toHaveBeenCalled();
});

test('редактирование пользователя: смена пароля с совпадающим подтверждением сохраняет новый пароль', async () => {
    renderDialog({user: {id: 'u1', username: 'bob', role: 'READ'}, isSelf: false});

    fireEvent.change(field(PASSWORD_LABEL), {target: {value: 'newpass1'}});
    fireEvent.change(field(CONFIRMATION_LABEL), {target: {value: 'newpass1'}});
    fireEvent.click(screen.getByRole('button', {name: SAVE_BUTTON}));

    await waitFor(() => expect(updateUser).toHaveBeenCalledTimes(1));
    expect(updateUser).toHaveBeenCalledWith('u1', expect.objectContaining({password: 'newpass1'}));
});

test('редактирование профиля (isSelf): смена пароля с совпадающим подтверждением сохраняется через updateMe', async () => {
    renderDialog({user: {id: 'u1', username: 'bob', role: 'READ'}, isSelf: true});

    fireEvent.change(field(PASSWORD_LABEL), {target: {value: 'newpass1'}});
    fireEvent.change(field(CONFIRMATION_LABEL), {target: {value: 'newpass1'}});
    fireEvent.click(screen.getByRole('button', {name: SAVE_BUTTON}));

    await waitFor(() => expect(updateMe).toHaveBeenCalledTimes(1));
    expect(updateMe).toHaveBeenCalledWith(expect.objectContaining({password: 'newpass1'}));
});

test('редактирование профиля (isSelf): смена пароля с несовпадающим подтверждением блокирует отправку', async () => {
    renderDialog({user: {id: 'u1', username: 'bob', role: 'READ'}, isSelf: true});

    fireEvent.change(field(PASSWORD_LABEL), {target: {value: 'newpass1'}});
    fireEvent.change(field(CONFIRMATION_LABEL), {target: {value: 'other'}});
    fireEvent.click(screen.getByRole('button', {name: SAVE_BUTTON}));

    expect(await screen.findByText('Пароли не совпадают')).toBeInTheDocument();
    expect(updateMe).not.toHaveBeenCalled();
});
