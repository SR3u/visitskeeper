import {act, render, screen, fireEvent, cleanup} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import GoogleSearchBar from './GoogleSearchBar';

let capturedOnNavigate = null;
let capturedOnDelete = null;
let lastInitialItem = undefined;

vi.mock('./AuthContext', () => ({
    useAuth: () => ({canWrite: true, user: {}, isAuthenticated: true, loading: false}),
    AuthProvider: ({children}) => children,
}));

vi.mock('./ThemeContext', () => ({
    useThemeMode: () => ({mode: 'light', toggleTheme: () => {}}),
}));

vi.mock('./GridView', () => ({default: () => <div/>}));
vi.mock('./ItemTypeMenu', () => ({default: () => <div/>}));
vi.mock('./UserMenu', () => ({default: () => <div/>}));
vi.mock('./ItemEditorDialog', () => ({default: () => <div/>}));

vi.mock('./ItemDeleteDialog', () => ({
    default: (props) => props.open ? <button data-testid="confirm-delete" onClick={props.onConfirm}>confirm</button> : null,
}));

vi.mock('./SelectedItemView', () => ({
    default: (props) => {
        capturedOnNavigate = props.onNavigate;
        capturedOnDelete = props.onDelete;
        lastInitialItem = props.initialItem;
        return <div data-testid="selected"/>;
    },
}));

vi.mock('./util', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        fetchItem: vi.fn(async (id, type) => ({id, _type: type || 'person', displayName: 'x'})),
        fetchSearch: vi.fn(async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})),
        fetchEntityOrNull: vi.fn(async (entry) => ({id: entry.id, _type: entry.type, displayName: 'x'})),
        deleteItem: vi.fn(async () => {}),
        saveItem: vi.fn(async () => ({})),
    };
});

import {fetchEntityOrNull, deleteItem} from './util';

const itemA = {id: 'a', _type: 'person', displayName: 'A'};
const itemB = {id: 'b', _type: 'visit', displayName: 'B'};
const itemC = {id: 'c', _type: 'venue', displayName: 'C'};

async function open(item) {
    await act(async () => { capturedOnNavigate(item); });
}

function popBack(pos) {
    act(() => { window.dispatchEvent(new PopStateEvent('popstate', {state: {__svkPos: pos}})); });
}

function popForward(pos) {
    act(() => { window.dispatchEvent(new PopStateEvent('popstate', {state: {__svkPos: pos}})); });
}

describe('GoogleSearchBar navigation history', () => {
    beforeEach(() => {
        window.localStorage.clear();
        window.history.replaceState(null, '', '/');
        capturedOnNavigate = null;
        capturedOnDelete = null;
        lastInitialItem = undefined;
        vi.mocked(fetchEntityOrNull).mockClear();
        vi.mocked(fetchEntityOrNull).mockImplementation(async (entry) => ({id: entry.id, _type: entry.type, displayName: 'x'}));
        vi.mocked(deleteItem).mockClear();
    });

    afterEach(() => { cleanup(); });

    test('back goes to previous entity, re-fetched by id+type; forward returns', async () => {
        render(<GoogleSearchBar/>);
        await open(itemA);
        await open(itemB);
        await open(itemC);

        // кнопка «назад»: browser pos 3 -> 2
        popBack(2);
        await act(async () => {});
        expect(fetchEntityOrNull).toHaveBeenCalledWith({id: 'b', type: 'visit'});
        expect(lastInitialItem).toMatchObject({id: 'b', _type: 'visit'});

        // «назад» ещё раз: -> A
        popBack(1);
        await act(async () => {});
        expect(fetchEntityOrNull).toHaveBeenCalledWith({id: 'a', type: 'person'});
        expect(lastInitialItem).toMatchObject({id: 'a', _type: 'person'});

        // «вперёд»: -> B
        popForward(2);
        await act(async () => {});
        expect(fetchEntityOrNull).toHaveBeenCalledWith({id: 'b', type: 'visit'});
        expect(lastInitialItem).toMatchObject({id: 'b', _type: 'visit'});
    });

    test('single entity: back does nothing', async () => {
        render(<GoogleSearchBar/>);
        await open(itemA);
        const before = lastInitialItem;
        popBack(0);
        await act(async () => {});
        expect(fetchEntityOrNull).not.toHaveBeenCalled();
        expect(lastInitialItem).toBe(before);
    });

    test('empty history: no reaction', () => {
        render(<GoogleSearchBar/>);
        popBack(0);
        popForward(1);
        expect(fetchEntityOrNull).not.toHaveBeenCalled();
    });

    test('missing entity from history is removed and switches to previous', async () => {
        render(<GoogleSearchBar/>);
        await open(itemA);
        await open(itemB);
        // B отсутствует на бэкенде:
        vi.mocked(fetchEntityOrNull).mockImplementation(async (entry) => {
            if (entry.id === 'b') return null;
            return {id: entry.id, _type: entry.type, displayName: 'x'};
        });
        // «назад» на B (переход... сделаем forward-цель B отсутствующей):
        // текущая позиция после A->B->... ; проще: назад с C на B
        await open(itemC); // A,B,C
        popBack(2); // -> B, но B отсутствует
        await act(async () => {});
        // B удалена из истории, переключение на предыдущую A
        expect(lastInitialItem).toMatchObject({id: 'a', _type: 'person'});
    });

    test('deleting current entity removes it from history; back returns to previous', async () => {
        render(<GoogleSearchBar/>);
        await open(itemA);
        await open(itemB);
        await open(itemC); // A,B,C current C

        // удалить текущую C
        act(() => { capturedOnDelete(itemC); });
        const confirm = await screen.findByTestId('confirm-delete');
        await act(async () => { fireEvent.click(confirm); });
        expect(deleteItem).toHaveBeenCalledWith('venue', 'c');
        expect(lastInitialItem).toBeNull(); // как сейчас пусто

        // «назад» -> B (C удалена из истории; история A,B)
        popBack(2);
        await act(async () => {});
        expect(fetchEntityOrNull).toHaveBeenCalledWith({id: 'b', type: 'visit'});
        expect(lastInitialItem).toMatchObject({id: 'b', _type: 'visit'});
    });

    test('after deletion leaving single entity, back does nothing (single-entity rule)', async () => {
        render(<GoogleSearchBar/>);
        await open(itemA);
        await open(itemB); // A,B current B
        act(() => { capturedOnDelete(itemB); });
        const confirm = await screen.findByTestId('confirm-delete');
        await act(async () => { fireEvent.click(confirm); });
        expect(lastInitialItem).toBeNull();
        popBack(1);
        await act(async () => {});
        expect(fetchEntityOrNull).not.toHaveBeenCalled(); // история [A] — одна сущность
    });
});
