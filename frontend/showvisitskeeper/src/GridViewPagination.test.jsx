import React from 'react';
import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import {describe, expect, test, vi} from 'vitest';
import {ThemeProvider} from './ThemeContext';
import GridView from './GridView';

const PAGE_SIZE = 10;
const TOTAL_ITEMS = 25;
const LAST_PAGE = Math.ceil(TOTAL_ITEMS / PAGE_SIZE) - 1; // 2

function makeFetchItems() {
    return vi.fn(async (page, pageSize) => {
        const start = page * pageSize;
        const count = Math.max(0, Math.min(pageSize, TOTAL_ITEMS - start));
        return {
            content: Array.from({length: count}, (_, i) => ({
                id: `item-${start + i}`,
                _type: 'person',
                type: 'person',
                displayName: `Элемент ${start + i}`,
            })),
            pages: {pages: Math.ceil(TOTAL_ITEMS / pageSize), items: TOTAL_ITEMS, page},
        };
    });
}

function renderGrid({fetchItems, page = 0, showFirstLastPageButtons = true} = {}) {
    return render(
        <ThemeProvider>
            <GridView
                columns={[{field: 'searchResultName', headerName: 'Имя', width: 290}]}
                fetchItems={fetchItems}
                itemsType="person"
                onItemClick={() => {}}
                initialPaginationModel={{page, pageSize: PAGE_SIZE}}
                showFirstLastPageButtons={showFirstLastPageButtons}
            />
        </ThemeProvider>
    );
}

const firstPageButton = () => screen.getByRole('button', {name: 'Go to first page'});
const lastPageButton = () => screen.getByRole('button', {name: 'Go to last page'});

describe('GridView: кнопки перехода в начало и в конец', () => {
    test('кнопки «на первую» и «на последнюю» страницу отображаются', async () => {
        const fetchItems = makeFetchItems();
        renderGrid({fetchItems});

        await waitFor(() => expect(fetchItems).toHaveBeenCalledWith(0, PAGE_SIZE));

        expect(await screen.findByRole('button', {name: 'Go to first page'})).toBeInTheDocument();
        expect(screen.getByRole('button', {name: 'Go to last page'})).toBeInTheDocument();
    });

    test('на первой странице кнопка перехода в начало неактивна', async () => {
        const fetchItems = makeFetchItems();
        renderGrid({fetchItems, page: 0});

        await waitFor(() => expect(lastPageButton()).toBeEnabled()); // данные загружены

        expect(firstPageButton()).toBeDisabled();
    });

    test('на последней странице кнопка перехода в конец неактивна', async () => {
        const fetchItems = makeFetchItems();
        renderGrid({fetchItems, page: LAST_PAGE});

        await waitFor(() => expect(fetchItems).toHaveBeenCalledWith(LAST_PAGE, PAGE_SIZE));
        await waitFor(() => expect(firstPageButton()).toBeEnabled()); // данные загружены

        expect(lastPageButton()).toBeDisabled();
    });

    test('переход в конец запрашивает последнюю страницу', async () => {
        const fetchItems = makeFetchItems();
        renderGrid({fetchItems, page: 0});

        await waitFor(() => expect(lastPageButton()).toBeEnabled()); // данные загружены

        fireEvent.click(lastPageButton());

        await waitFor(() => expect(fetchItems).toHaveBeenCalledWith(LAST_PAGE, PAGE_SIZE));
    });

    test('переход в начало запрашивает первую страницу', async () => {
        const fetchItems = makeFetchItems();
        renderGrid({fetchItems, page: LAST_PAGE});

        await waitFor(() => expect(firstPageButton()).toBeEnabled()); // данные загружены

        fireEvent.click(firstPageButton());

        await waitFor(() => expect(fetchItems).toHaveBeenCalledWith(0, PAGE_SIZE));
    });

    test('без пропа showFirstLastPageButtons кнопки не показываются', async () => {
        const fetchItems = makeFetchItems();
        renderGrid({fetchItems, showFirstLastPageButtons: false});

        await waitFor(() => expect(fetchItems).toHaveBeenCalledWith(0, PAGE_SIZE));

        expect(screen.queryByRole('button', {name: 'Go to first page'})).not.toBeInTheDocument();
        expect(screen.queryByRole('button', {name: 'Go to last page'})).not.toBeInTheDocument();
    });
});
