import React from 'react';
import {fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {ThemeProvider} from './ThemeContext';
import ItemSelect from './ItemSelect';
import ItemEditorDialog from './ItemEditorDialog';
import {fetchItem, fetchProductions, fetchSearch} from './util';

vi.mock('./util', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        fetchItem: vi.fn(),
        fetchSearch: vi.fn(async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})),
        fetchProductions: vi.fn(async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})),
        saveItem: vi.fn(),
    };
});

const newPerson = {
    id: 'person-new',
    _type: 'PERSON',
    type: 'COMPOSER',
    shortName: 'новыйкомпозитор',
    fullName: 'Новый Композитор',
    displayName: 'Новый Композитор',
};

const emptySearch = () => ({content: [], pages: {pages: 0, items: 0, page: 0}});

const openSelectDialog = async (buttonName) => {
    fireEvent.click(screen.getByRole('button', {name: buttonName}));
    await waitFor(() => expect(screen.getByRole('button', {name: 'Закрыть и применить'})).toBeInTheDocument());
    return screen.getByRole('dialog');
};

const openCreateDialog = async (selectDialog) => {
    fireEvent.click(within(selectDialog).getByRole('button', {name: 'Создать'}));
    await waitFor(() => {
        const dialogs = screen.getAllByRole('dialog');
        expect(within(dialogs[dialogs.length - 1]).getByText('Создание человека')).toBeInTheDocument();
    });
    return screen.getAllByRole('dialog').slice(-1)[0];
};

beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchSearch).mockResolvedValue(emptySearch());
    vi.mocked(fetchProductions).mockResolvedValue(emptySearch());
});

describe('создание связанной сущности из окна поиска', () => {
    test('кнопка «+» открывает форму создания типа kind, созданная сущность выбирается и применяется', async () => {
        const onChange = vi.fn();
        const onCreateEntity = vi.fn(async () => newPerson);
        render(
            <ThemeProvider>
                <ItemSelect
                    label="Композиторы"
                    kind="person"
                    selectedItems={[]}
                    onChange={onChange}
                    multiple
                    fetchItems={emptySearch}
                    onCreateEntity={onCreateEntity}
                />
            </ThemeProvider>
        );

        const selectDialog = await openSelectDialog('Композиторы');
        expect(within(selectDialog).getByText('Выбрано: 0')).toBeInTheDocument();

        const createDialog = await openCreateDialog(selectDialog);
        fireEvent.change(within(createDialog).getByLabelText('Полное имя'), {target: {value: newPerson.fullName}});
        fireEvent.click(within(createDialog).getByRole('button', {name: 'Сохранить'}));

        await waitFor(() => expect(onCreateEntity).toHaveBeenCalledTimes(1));
        expect(onCreateEntity).toHaveBeenCalledWith('person', {
            type: 'COMPOSER',
            shortName: '',
            fullName: newPerson.fullName,
            avatarUrl: '',
        });

        // Форма создания закрылась, окно поиска осталось открытым с выбранной сущностью.
        await waitFor(() => expect(screen.queryByText('Создание человека')).not.toBeInTheDocument());
        expect(within(selectDialog).getByText('Выбрано: 1')).toBeInTheDocument();
        expect(within(selectDialog).getByText('Добавлено')).toBeInTheDocument();

        fireEvent.click(within(selectDialog).getByRole('button', {name: 'Закрыть и применить'}));
        expect(onChange).toHaveBeenCalledWith([newPerson]);
    });

    test('в поле с единственным значением созданная сущность заменяет черновик выбора', async () => {
        const existing = {id: 'person-old', _type: 'PERSON', displayName: 'Старый Автор'};
        const onChange = vi.fn();
        render(
            <ThemeProvider>
                <ItemSelect
                    label="Дирижёр"
                    kind="person"
                    selectedItems={[existing]}
                    onChange={onChange}
                    multiple={false}
                    fetchItems={emptySearch}
                    onCreateEntity={vi.fn(async () => newPerson)}
                />
            </ThemeProvider>
        );

        const selectDialog = await openSelectDialog('Дирижёр');
        expect(within(selectDialog).getByText('Выбрано: 1')).toBeInTheDocument();

        const createDialog = await openCreateDialog(selectDialog);
        fireEvent.click(within(createDialog).getByRole('button', {name: 'Сохранить'}));

        await waitFor(() => expect(screen.queryByText('Создание человека')).not.toBeInTheDocument());
        expect(within(selectDialog).getByText('Выбрано: 1')).toBeInTheDocument();
        fireEvent.click(within(selectDialog).getByRole('button', {name: 'Закрыть и применить'}));
        expect(onChange).toHaveBeenCalledWith([newPerson]);
    });

    test('при ошибке создания форма остаётся открытой, выбор не меняется', async () => {
        const onChange = vi.fn();
        render(
            <ThemeProvider>
                <ItemSelect
                    label="Композиторы"
                    kind="person"
                    selectedItems={[]}
                    onChange={onChange}
                    multiple
                    fetchItems={emptySearch}
                    onCreateEntity={vi.fn(async () => null)}
                />
            </ThemeProvider>
        );

        const selectDialog = await openSelectDialog('Композиторы');
        const createDialog = await openCreateDialog(selectDialog);
        fireEvent.click(within(createDialog).getByRole('button', {name: 'Сохранить'}));

        expect(await within(createDialog).findByText('Не удалось создать сущность')).toBeInTheDocument();
        expect(within(selectDialog).getByText('Выбрано: 0')).toBeInTheDocument();
        expect(onChange).not.toHaveBeenCalled();
    });

    test('кнопка «+» скрыта, если обработчик создания не передан', async () => {
        render(
            <ThemeProvider>
                <ItemSelect
                    label="Соответствующий человек (PERSON)"
                    kind="person"
                    selectedItems={[]}
                    onChange={() => {}}
                    multiple={false}
                />
            </ThemeProvider>
        );

        const selectDialog = await openSelectDialog('Соответствующий человек (PERSON)');
        expect(within(selectDialog).queryByRole('button', {name: 'Создать'})).not.toBeInTheDocument();
    });
});

// Подмена сетевого уровня для проверки реального пути createAndFetchItem -> saveItem -> fetchItem.
const stubBackendFetch = () => {
    const templates = {
        person: newPerson,
        composition: {
            id: 'composition-new',
            _type: 'COMPOSITION',
            name: 'Новое произведение',
            displayName: 'Новое произведение',
        },
        production: {
            id: 'production-new',
            _type: 'PRODUCTION',
            displayName: 'Новая постановка',
        },
    };
    const store = new Map();
    const respond = (body, status = 200) => ({ok: status < 400, status, json: async () => body});
    const fetchMock = vi.fn(async (url, options = {}) => {
        const str = String(url);
        const method = options.method || 'GET';
        if (method === 'POST') {
            const kind = str.match(/\/item\/([^?]+)/)?.[1];
            const payload = JSON.parse(options.body);
            const template = templates[kind];
            const created = {
                ...template,
                ...payload,
                displayName: payload.fullName || payload.name || template.displayName,
            };
            store.set(created.id, created);
            return respond({id: created.id, _type: created._type}, 201);
        }
        if (method === 'GET' && str.includes('/item/')) {
            const id = new URLSearchParams(str.split('?')[1] || '').get('id');
            return respond(store.get(id) || null, store.has(id) ? 200 : 404);
        }
        return respond(emptySearch());
    });
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
};

describe('создание связанной сущности в формах редактирования', () => {
    afterEach(() => vi.unstubAllGlobals());

    test('создание нового артиста прямо из формы визита', async () => {
        const fetchMock = stubBackendFetch();
        const onSave = vi.fn(async () => null);

        render(
            <ThemeProvider>
                <ItemEditorDialog open kind="visit" item={null} onClose={() => {}} onSave={onSave}/>
            </ThemeProvider>
        );

        const selectDialog = await openSelectDialog('Артисты');
        const createDialog = await openCreateDialog(selectDialog);
        fireEvent.change(within(createDialog).getByLabelText('Полное имя'), {target: {value: newPerson.fullName}});
        fireEvent.click(within(createDialog).getByRole('button', {name: 'Сохранить'}));

        await waitFor(() => expect(screen.queryByText('Создание человека')).not.toBeInTheDocument());
        expect(fetchMock.mock.calls.some(([url, opts]) =>
            String(url).includes('/item/person') && opts.method === 'POST'
            && JSON.parse(opts.body).fullName === newPerson.fullName)).toBe(true);
        expect(within(selectDialog).getByText('Выбрано: 1')).toBeInTheDocument();

        fireEvent.click(within(selectDialog).getByRole('button', {name: 'Закрыть и применить'}));
        expect(screen.getByText('Новый Композитор')).toBeInTheDocument();

        await waitFor(() => expect(screen.queryByText('Выбрано: 1')).not.toBeInTheDocument());
        fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));
        await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
        expect(onSave.mock.calls[0][0].artistIds).toEqual([newPerson.id]);
    });

    test('рекурсивное создание: визит → постановка → произведение', async () => {
        const fetchMock = stubBackendFetch();

        render(
            <ThemeProvider>
                <ItemEditorDialog open kind="visit" item={null} onClose={() => {}} onSave={vi.fn(async () => null)}/>
            </ThemeProvider>
        );

        // 1. В визите открываем поиск постановок и создаём новую постановку.
        const productionsSelect = await openSelectDialog('Произведения');
        fireEvent.click(within(productionsSelect).getByRole('button', {name: 'Создать'}));
        const productionCreate = screen.getAllByRole('dialog').slice(-1)[0];
        expect(within(productionCreate).getByText('Создание постановки')).toBeInTheDocument();

        // 2. В форме постановки открываем поиск произведения и создаём новое произведение.
        fireEvent.click(within(productionCreate).getByRole('button', {name: 'Произведение'}));
        const compositionSelectDialog = screen.getAllByRole('dialog').slice(-1)[0];
        fireEvent.click(within(compositionSelectDialog).getByRole('button', {name: 'Создать'}));
        const compositionCreate = screen.getAllByRole('dialog').slice(-1)[0];
        expect(within(compositionCreate).getByText('Создание произведения')).toBeInTheDocument();

        fireEvent.change(within(compositionCreate).getByLabelText(/Название/), {target: {value: 'Новое произведение'}});
        fireEvent.click(within(compositionCreate).getByRole('button', {name: 'Сохранить'}));

        // Произведение выбрано в поиске постановки; форма постановки остаётся открытой.
        await waitFor(() => expect(screen.queryByText('Создание произведения')).not.toBeInTheDocument());
        expect(within(compositionSelectDialog).getByText('Выбрано: 1')).toBeInTheDocument();
        fireEvent.click(within(compositionSelectDialog).getByRole('button', {name: 'Закрыть и применить'}));
        expect(within(productionCreate).getByText('Новое произведение')).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByText('Выбрано: 1')).not.toBeInTheDocument());

        // 3. Сохраняем постановку — она выбрана в поиске визита.
        fireEvent.click(within(productionCreate).getByRole('button', {name: 'Сохранить'}));
        await waitFor(() => expect(screen.queryByText('Создание постановки')).not.toBeInTheDocument());
        expect(within(productionsSelect).getByText('Выбрано: 1')).toBeInTheDocument();
        fireEvent.click(within(productionsSelect).getByRole('button', {name: 'Закрыть и применить'}));
        expect(screen.getAllByText('Новая постановка').length).toBeGreaterThan(0);

        const posts = fetchMock.mock.calls.filter(([, opts]) => opts.method === 'POST');
        expect(posts).toHaveLength(2);
        expect(String(posts[0][0])).toContain('/item/composition');
        expect(JSON.parse(posts[0][1].body).name).toBe('Новое произведение');
        expect(String(posts[1][0])).toContain('/item/production');
        expect(JSON.parse(posts[1][1].body).compositionId).toBe('composition-new');
    });
});
