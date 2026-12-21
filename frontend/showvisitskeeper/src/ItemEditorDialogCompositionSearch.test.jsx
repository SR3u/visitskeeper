import React from 'react';
import {fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import {beforeEach, describe, expect, test, vi} from 'vitest';
import {ThemeProvider} from './ThemeContext';
import ItemEditorDialog from './ItemEditorDialog';
import {fetchCompositions, fetchSearch} from './util';

vi.mock('./util', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        fetchItem: vi.fn(async () => null),
        fetchSearch: vi.fn(async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})),
        fetchCompositions: vi.fn(async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})),
    };
});

describe('поиск произведения в форме постановки', () => {
    beforeEach(() => vi.clearAllMocks());

    test('использует серверный поиск /search/json с фильтром COMPOSITION', async () => {
        render(
            <ThemeProvider>
                <ItemEditorDialog open kind="production" item={null} onClose={() => {}} onSave={async () => null}/>
            </ThemeProvider>
        );

        fireEvent.click(screen.getByRole('button', {name: 'Произведение'}));

        const dialogs = await screen.findAllByRole('dialog');
        const selectDialog = dialogs[dialogs.length - 1];
        const input = within(selectDialog).getByLabelText('Поиск Произведение');
        fireEvent.change(input, {target: {value: 'Гамлет'}});

        await waitFor(() => expect(fetchSearch.mock.calls.some(c => c[0] === 'Гамлет')).toBe(true), {timeout: 2000});

        const call = fetchSearch.mock.calls.find(c => c[0] === 'Гамлет');
        expect(call[3]).toEqual(['COMPOSITION']);
        expect(fetchCompositions).not.toHaveBeenCalled();
    });
});
