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

describe('GoogleSearchBar: таблица результатов поиска', () => {
    test('включены кнопки перехода в начало и в конец', async () => {
        gridViewProps = null;
        window.localStorage.clear();
        await act(async () => {
            render(<GoogleSearchBar/>);
        });

        // таблица результатов поиска находится в Drawer — открываем его
        await act(async () => {
            fireEvent.click(screen.getByRole('button', {name: 'menu'}));
        });

        expect(gridViewProps).not.toBeNull();
        expect(gridViewProps.showFirstLastPageButtons).toBe(true);
    });
});
