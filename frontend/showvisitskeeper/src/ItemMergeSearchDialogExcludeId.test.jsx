import React from 'react';
import {act, render, waitFor} from '@testing-library/react';
import {beforeEach, describe, expect, test, vi} from 'vitest';
import {ThemeProvider} from './ThemeContext';
import ItemMergeSearchDialog from './ItemMergeSearchDialog';
import {fetchSearch} from './util';

const leftId = '11111111-2222-3333-4444-555566667777';
const otherId = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';

let gridViewProps = null;

vi.mock('./GridView', () => ({
    default: (props) => {
        gridViewProps = props;
        return <div/>;
    },
}));

vi.mock('./util', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        fetchEntityOrNull: vi.fn(async () => null),
        fetchSearch: vi.fn(async () => ({
            content: [
                {id: leftId, fullName: 'Текущая', type: 'PERSON'},
                {id: otherId, fullName: 'Другая', type: 'PERSON'},
            ],
            pages: {pages: 1, items: 2, page: 0},
        })),
    };
});

describe('поиск пары для слияния', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        gridViewProps = null;
    });

    test('excludeId передаётся на сервер, ответ не фильтруется локально', async () => {
        render(
            <ThemeProvider>
                <ItemMergeSearchDialog
                    open
                    kind="person"
                    excludeId={leftId}
                    onSelect={() => {}}
                    onClose={() => {}}
                />
            </ThemeProvider>
        );

        await waitFor(() => expect(gridViewProps).not.toBeNull());

        let result;
        await act(async () => {
            result = await gridViewProps.fetchItems(0, 10);
        });

        expect(fetchSearch).toHaveBeenCalledWith('', 0, 10, ['PERSON'], leftId);
        // Фильтрация текущей сущности делается сервером; клиент использует content как есть.
        expect(result.content.map(i => i.id)).toEqual([leftId, otherId]);
        expect(result.pages.items).toBe(2);
    });
});
