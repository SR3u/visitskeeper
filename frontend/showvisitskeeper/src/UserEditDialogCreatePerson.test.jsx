import React from 'react';
import {fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {ThemeProvider} from './ThemeContext';
import UserEditDialog from './UserEditDialog';
import {updateMe, updateUser} from './auth';
import {fetchItem, fetchSearch} from './util';

vi.mock('./auth', async (importOriginal) => ({
    ...(await importOriginal()),
    createUser: vi.fn(async () => ({})),
    updateMe: vi.fn(async () => ({})),
    updateUser: vi.fn(async () => ({})),
}));

vi.mock('./util', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        fetchItem: vi.fn(async () => null),
        fetchSearch: vi.fn(async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})),
    };
});

const createdPerson = {
    id: 'person-new',
    _type: 'PERSON',
    type: 'COMPOSER',
    shortName: 'новыйчеловек',
    fullName: 'Новый Человек',
    displayName: 'Новый Человек',
};

const stubBackendFetch = () => {
    const fetchMock = vi.fn(async (url, options = {}) => {
        const str = String(url);
        if (options.method === 'POST' && str.includes('/item/person')) {
            const payload = JSON.parse(options.body);
            return {ok: true, status: 201, json: async () => ({id: createdPerson.id, _type: 'PERSON'})};
        }
        if (options.method === 'GET' && str.includes('/item/person')) {
            return {ok: true, status: 200, json: async () => createdPerson};
        }
        return {ok: true, status: 200, json: async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})};
    });
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
};

const openPersonSearch = async () => {
    fireEvent.click(screen.getByRole('button', {name: 'Соответствующий человек (PERSON)'}));
    await waitFor(() => expect(screen.getByRole('button', {name: 'Закрыть и применить'})).toBeInTheDocument());
    return screen.getByRole('dialog');
};

const createPersonInSearch = async (selectDialog) => {
    fireEvent.click(within(selectDialog).getByRole('button', {name: 'Создать'}));
    await waitFor(() => expect(screen.getByText('Создание человека')).toBeInTheDocument());
    const createDialog = screen.getAllByRole('dialog').slice(-1)[0];
    fireEvent.change(within(createDialog).getByLabelText('Полное имя'), {target: {value: createdPerson.fullName}});
    fireEvent.click(within(createDialog).getByRole('button', {name: 'Сохранить'}));
    await waitFor(() => expect(screen.queryByText('Создание человека')).not.toBeInTheDocument());
    expect(within(selectDialog).getByText('Выбрано: 1')).toBeInTheDocument();
    fireEvent.click(within(selectDialog).getByRole('button', {name: 'Закрыть и применить'}));
    await waitFor(() => expect(screen.queryByText('Выбрано: 1')).not.toBeInTheDocument());
};

beforeEach(() => {
    vi.clearAllMocks();
});

afterEach(() => vi.unstubAllGlobals());

describe('кнопка «+» в окне редактирования пользователя', () => {
    test('скрыта, когда canCreatePerson не передан (READ)', async () => {
        render(
            <ThemeProvider>
                <UserEditDialog open isSelf user={{id: 'u1', username: 'reader', role: 'READ'}} onClose={() => {}}/>
            </ThemeProvider>
        );

        const selectDialog = await openPersonSearch();
        expect(within(selectDialog).queryByRole('button', {name: 'Создать'})).not.toBeInTheDocument();
    });

    test('WRITE/ADMIN: созданный человек выбирается и сохраняется как personId профиля', async () => {
        const fetchMock = stubBackendFetch();
        render(
            <ThemeProvider>
                <UserEditDialog
                    open
                    isSelf
                    canCreatePerson
                    user={{id: 'u1', username: 'writer', role: 'WRITE'}}
                    onClose={() => {}}
                    onSaved={() => {}}
                />
            </ThemeProvider>
        );

        const selectDialog = await openPersonSearch();
        await createPersonInSearch(selectDialog);
        expect(screen.getByText('Новый Человек')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));
        await waitFor(() => expect(updateMe).toHaveBeenCalledTimes(1));
        expect(updateMe).toHaveBeenCalledWith(expect.objectContaining({personId: createdPerson.id}));
        expect(fetchMock.mock.calls.some(([url, opts]) =>
            String(url).includes('/item/person') && opts.method === 'POST')).toBe(true);
    });

    test('ADMIN: созданный человек сохраняется как personId другого пользователя', async () => {
        stubBackendFetch();
        render(
            <ThemeProvider>
                <UserEditDialog
                    open
                    isSelf={false}
                    canCreatePerson
                    user={{id: 'u2', username: 'bob', role: 'READ'}}
                    onClose={() => {}}
                    onSaved={() => {}}
                />
            </ThemeProvider>
        );

        const selectDialog = await openPersonSearch();
        await createPersonInSearch(selectDialog);

        fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));
        await waitFor(() => expect(updateUser).toHaveBeenCalledTimes(1));
        expect(updateUser).toHaveBeenCalledWith('u2', expect.objectContaining({personId: createdPerson.id}));
    });
});
