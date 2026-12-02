import React from 'react';
import {render, screen, fireEvent, waitFor, within} from '@testing-library/react';
import {expect, test, vi, beforeEach} from 'vitest';
import ItemSelect from './ItemSelect';
import {fetchItem} from './util';
import {ThemeProvider} from './ThemeContext';

vi.mock('./util', async (importOriginal) => {
    const actual = await importOriginal();
    return {...actual, fetchItem: vi.fn(), fetchSearch: vi.fn()};
});

const personA = {id: 'p-a', _type: 'PERSON', fullName: 'Иван Иванов', type: 'COMPOSER'};
const personB = {id: 'p-b', _type: 'PERSON', fullName: 'Пётр Петров', type: 'ACTOR'};

const searchResponse = (items) => ({
    content: items,
    pages: {pages: 1, items: items.length, page: 0},
});

const renderItemSelect = (props = {}) => render(
    <ThemeProvider>
        <ItemSelect
            label="Композиторы"
            kind="person"
            selectedItems={[]}
            onChange={() => {}}
            multiple
            fetchItems={async () => searchResponse([personA, personB])}
            {...props}
        />
    </ThemeProvider>
);

const openDialog = async (name = 'Композиторы') => {
    fireEvent.click(screen.getByRole('button', {name}));
    await waitFor(() => expect(screen.getByRole('button', {name: 'Закрыть и применить'})).toBeInTheDocument());
    return screen.getByRole('dialog');
};

const clickResult = async (dialog, name) => {
    await waitFor(() => expect(within(dialog).getByText(name)).toBeInTheDocument());
    fireEvent.click(within(dialog).getByText(name));
};

beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchItem).mockImplementation(async (id) => (id === personA.id ? personA : personB));
});

test('dialog shows two close buttons and a counter of selected entities', async () => {
    renderItemSelect({selectedItems: [personA]});
    const dialog = await openDialog();

    expect(within(dialog).getByRole('button', {name: 'Закрыть и применить'})).toBeInTheDocument();
    expect(within(dialog).getByRole('button', {name: 'Закрыть и отменить'})).toBeInTheDocument();
    expect(within(dialog).getByText('Выбрано: 1')).toBeInTheDocument();
});

test('click on entity toggles selection, updates counter and shows toasts', async () => {
    renderItemSelect();
    const dialog = await openDialog();

    expect(within(dialog).getByText('Выбрано: 0')).toBeInTheDocument();

    // Добавление кликом.
    await clickResult(dialog, 'Иван Иванов');

    await waitFor(() => expect(within(dialog).getByText('Добавлено')).toBeInTheDocument());
    expect(within(dialog).getByText('Выбрано: 1')).toBeInTheDocument();

    // Удаление кликом по уже выбранной.
    await clickResult(dialog, 'Иван Иванов');

    await waitFor(() => expect(within(dialog).getByText('Удалено')).toBeInTheDocument());
    expect(within(dialog).getByText('Выбрано: 0')).toBeInTheDocument();
});

test('close with apply applies draft selection via onChange and closes dialog', async () => {
    const onChange = vi.fn();
    renderItemSelect({onChange});
    const dialog = await openDialog();

    await clickResult(dialog, 'Иван Иванов');
    await waitFor(() => expect(within(dialog).getByText('Выбрано: 1')).toBeInTheDocument());

    fireEvent.click(within(dialog).getByRole('button', {name: 'Закрыть и применить'}));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith([personA]);
    await waitFor(() => expect(screen.queryByRole('button', {name: 'Закрыть и применить'})).not.toBeInTheDocument());
});

test('close with cancel reverts changes made in dialog and does not call onChange', async () => {
    const onChange = vi.fn();
    renderItemSelect({selectedItems: [personB], onChange});
    const dialog = await openDialog();

    // Добавить ещё одну и удалить выбранную внутри окна.
    await clickResult(dialog, 'Иван Иванов');
    await waitFor(() => expect(within(dialog).getByText('Выбрано: 2')).toBeInTheDocument());
    await clickResult(dialog, 'Пётр Петров');
    await waitFor(() => expect(within(dialog).getByText('Выбрано: 1')).toBeInTheDocument());

    fireEvent.click(within(dialog).getByRole('button', {name: 'Закрыть и отменить'}));

    expect(onChange).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole('button', {name: 'Закрыть и отменить'})).not.toBeInTheDocument());

    // При повторном открытии счётчик снова показывает исходный выбор.
    const reopened = await openDialog();
    expect(within(reopened).getByText('Выбрано: 1')).toBeInTheDocument();
});

test('removal in dialog does not call onChange until applied', async () => {
    const onChange = vi.fn();
    renderItemSelect({selectedItems: [personA], onChange});
    const dialog = await openDialog();

    await clickResult(dialog, 'Иван Иванов');
    await waitFor(() => expect(within(dialog).getByText('Выбрано: 0')).toBeInTheDocument());

    // Пока не нажата «Закрыть и применить», поле родителя не меняется.
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole('button', {name: 'Закрыть и применить'}));
    expect(onChange).toHaveBeenCalledWith([]);
});

test('single-select field: click on another entity replaces selection, click on selected clears it', async () => {
    const onChange = vi.fn();
    renderItemSelect({multiple: false, label: 'Площадка', onChange});
    const dialog = await openDialog('Площадка');

    await clickResult(dialog, 'Иван Иванов');
    await waitFor(() => expect(within(dialog).getByText('Выбрано: 1')).toBeInTheDocument());

    // Клик по другой сущности заменяет выбор.
    await clickResult(dialog, 'Пётр Петров');
    await waitFor(() => expect(within(dialog).getByText('Выбрано: 1')).toBeInTheDocument());

    // Клик по уже выбранной снимает выбор.
    await clickResult(dialog, 'Пётр Петров');
    await waitFor(() => expect(within(dialog).getByText('Выбрано: 0')).toBeInTheDocument());

    fireEvent.click(within(dialog).getByRole('button', {name: 'Закрыть и применить'}));
    expect(onChange).toHaveBeenCalledWith([]);
});
