import {act, render, cleanup} from '@testing-library/react';
import {afterEach, beforeEach, expect, test, vi} from 'vitest';
import GoogleSearchBar from './GoogleSearchBar';

const h = vi.hoisted(() => ({
    fetchEntityOrNullMock: vi.fn(async (entry) => ({id: entry.id, _type: entry.type, displayName: 'x'})),
    getLastInitialItem: () => h.lastInitialItem,
    lastInitialItem: undefined,
}));

vi.mock('./AuthContext', () => ({
    useAuth: () => ({canWrite: true, user: {id: 'u1', personId: 'p1', username: 'u', role: 'READ'}, isAuthenticated: true, loading: false}),
    AuthProvider: ({children}) => children,
}));

vi.mock('./ThemeContext', () => ({useThemeMode: () => ({mode: 'light', toggleTheme: () => {}})}));
vi.mock('./GridView', () => ({default: () => <div/>}));
vi.mock('./ItemTypeMenu', () => ({default: () => <div/>}));
vi.mock('./UserMenu', () => ({default: () => <div/>}));
vi.mock('./ItemEditorDialog', () => ({default: () => <div/>}));
vi.mock('./ItemDeleteDialog', () => ({default: () => null}));

vi.mock('./SelectedItemView', () => ({
    default: (props) => { h.lastInitialItem = props.initialItem; return <div data-testid="selected"/>; },
}));

vi.mock('./util', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        fetchItem: vi.fn(async (id, type) => ({id, _type: type || 'person', displayName: 'x'})),
        fetchSearch: vi.fn(async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})),
        fetchEntityOrNull: h.fetchEntityOrNullMock,
        deleteItem: vi.fn(async () => {}),
        saveItem: vi.fn(async () => ({})),
    };
});

beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
    h.lastInitialItem = undefined;
    h.fetchEntityOrNullMock.mockClear();
    h.fetchEntityOrNullMock.mockImplementation(async (entry) => ({id: entry.id, _type: entry.type, displayName: 'x'}));
});
afterEach(() => { cleanup(); });

test('no current item + user.personId -> opens mapped person and updates URL', async () => {
    render(<GoogleSearchBar/>);
    await act(async () => {});
    expect(h.fetchEntityOrNullMock).toHaveBeenCalledWith({id: 'p1', type: 'person'});
    expect(h.lastInitialItem).toMatchObject({id: 'p1', _type: 'person'});
    expect(window.location.hash).toBe('#/item/person/p1');
});

test('mapped person does not exist -> empty page, URL has no item', async () => {
    h.fetchEntityOrNullMock.mockImplementation(async () => null); // person not found on backend
    render(<GoogleSearchBar/>);
    await act(async () => {});
    expect(h.lastInitialItem ?? null).toBeNull();
    expect(window.location.hash).not.toContain('#/item/');
});
