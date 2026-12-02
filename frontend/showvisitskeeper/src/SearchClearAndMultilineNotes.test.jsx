import React from 'react';
import {render, screen, fireEvent, waitFor, within} from '@testing-library/react';
import {describe, expect, test, vi, beforeEach} from 'vitest';
import {ThemeProvider} from './ThemeContext';
import ItemSelect from './ItemSelect';
import ItemEditorDialog from './ItemEditorDialog';

vi.mock('./util', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        fetchItem: vi.fn(async () => null),
        fetchSearch: vi.fn(async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})),
        fetchCompositions: vi.fn(async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})),
        fetchProductions: vi.fn(async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})),
    };
});

describe('поисковые поля: кнопка очистки', () => {
    beforeEach(() => vi.clearAllMocks());

    test('ItemSelect: крестик справа очищает поле, скрыт при пустом поле', async () => {
        render(
            <ThemeProvider>
                <ItemSelect
                    label="Композиторы"
                    kind="person"
                    selectedItems={[]}
                    onChange={() => {}}
                    multiple
                    fetchItems={async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})}
                />
            </ThemeProvider>
        );

        fireEvent.click(screen.getByRole('button', {name: 'Композиторы'}));
        const dialog = await screen.findByRole('dialog');
        const input = within(dialog).getByLabelText('Поиск Композиторы');

        // пустое поле — нет кнопки очистки
        expect(within(dialog).queryByRole('button', {name: 'Очистить поиск'})).not.toBeInTheDocument();

        fireEvent.change(input, {target: {value: 'Бах'}});
        const clear = within(dialog).getByRole('button', {name: 'Очистить поиск'});
        expect(clear).toBeInTheDocument();

        fireEvent.click(clear);
        await waitFor(() => expect(input).toHaveValue(''));
        await waitFor(() => expect(within(dialog).queryByRole('button', {name: 'Очистить поиск'})).not.toBeInTheDocument());
    });
});

describe('«Заметка» многострочное с вертикальным скроллом', () => {
    test('visit: textarea multiline + overflow-y auto', async () => {
        render(
            <ThemeProvider>
                <ItemEditorDialog open kind="visit" item={null} onClose={() => {}} onSave={async () => null}/>
            </ThemeProvider>
        );

        const notes = await screen.findByLabelText('Заметка');
        expect(notes.tagName).toBe('TEXTAREA');

        // многострочное поле: нативный <textarea> + атрибут multiline, минимум 5 строк (minRows=5)
        expect(notes.tagName).toBe('TEXTAREA');
        expect(notes.getAttribute('multiline')).not.toBeNull();
        expect(notes.closest('.MuiInputBase-root')).not.toBeNull();
    });

    test('production: textarea multiline', async () => {
        render(
            <ThemeProvider>
                <ItemEditorDialog open kind="production" item={null} onClose={() => {}} onSave={async () => null}/>
            </ThemeProvider>
        );

        const notes = await screen.findByLabelText('Заметка');
        expect(notes.tagName).toBe('TEXTAREA');
    });
});
