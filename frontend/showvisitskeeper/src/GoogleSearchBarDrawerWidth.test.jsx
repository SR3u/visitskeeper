import React from 'react';
import {render, act, screen, fireEvent} from '@testing-library/react';
import {describe, expect, test, vi} from 'vitest';
import GoogleSearchBar from './GoogleSearchBar';

let gridViewProps = null;

vi.mock('./AuthContext', () => ({
    useAuth: () => ({canWrite: false, user: {}, isAuthenticated: true, loading: false}),
    AuthProvider: ({children}) => children,
}));

vi.mock('./ThemeContext', () => ({
    useThemeMode: () => ({mode: 'light', toggleTheme: () => {}}),
}));

vi.mock('./GridView', () => ({
    default: (props) => {
        gridViewProps = props;
        return <div/>;
    },
}));

vi.mock('./ItemTypeMenu', () => ({default: () => <div/>}));
vi.mock('./UserMenu', () => ({default: () => <div/>}));
vi.mock('./ItemEditorDialog', () => ({default: () => <div/>}));
vi.mock('./ItemDeleteDialog', () => ({default: () => null}));
vi.mock('./SelectedItemView', () => ({default: () => <div/>}));

vi.mock('./util', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        fetchItem: vi.fn(async () => null),
        fetchSearch: vi.fn(async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})),
        fetchEntityOrNull: vi.fn(async () => null),
        deleteItem: vi.fn(async () => {}),
        saveItem: vi.fn(async () => ({})),
    };
});

async function openDrawer() {
    gridViewProps = null;
    window.localStorage.clear();
    await act(async () => {
        render(<GoogleSearchBar/>);
    });
    await act(async () => {
        fireEvent.click(screen.getByRole('button', {name: 'menu'}));
    });
}

describe('GoogleSearchBar: адаптивная ширина панели поиска', () => {
    test('панель ограничена шириной вьюпорта и допускает горизонтальную прокрутку', async () => {
        await openDrawer();

        const panel = document.querySelector('.MuiDrawer-paper [role="presentation"]');
        expect(panel).not.toBeNull();
        expect(panel).toHaveStyle({
            width: '400px',
            maxWidth: '100vw',
            boxSizing: 'border-box',
            overflowX: 'auto',
        });
    });

    test('колонки результатов занимают доступную ширину панели', async () => {
        await openDrawer();

        expect(gridViewProps).not.toBeNull();
        expect(gridViewProps.columns).toEqual([
            expect.objectContaining({field: 'searchResultName', flex: 3, minWidth: 160}),
            expect.objectContaining({field: 'translatedType', flex: 1, minWidth: 72}),
        ]);
        expect(gridViewProps.columns.every(column => column.width === undefined)).toBe(true);
        expect(gridViewProps.sx).toEqual({minWidth: 0, maxWidth: '100%'});
    });
});
