import {act, render, screen, fireEvent, cleanup} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import GoogleSearchBar from './GoogleSearchBar';

let capturedOnNavigate = null;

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
vi.mock('./ItemDeleteDialog', () => ({default: () => null}));

vi.mock('./SelectedItemView', () => ({
    default: (props) => {
        capturedOnNavigate = props.onNavigate;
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

const itemA = {id: 'a', _type: 'person', displayName: 'A'};

async function open(item) {
    await act(async () => { capturedOnNavigate(item); });
}

describe('share + url', () => {
    beforeEach(() => {
        window.localStorage.clear();
        window.history.replaceState(null, '', '/');
        capturedOnNavigate = null;
    });
    afterEach(() => { cleanup(); vi.restoreAllMocks(); });

    test('opening item updates address bar', async () => {
        render(<GoogleSearchBar/>);
        await open(itemA);
        expect(window.location.hash).toBe('#/item/person/a');
        expect(window.location.href).toContain('#/item/person/a');
    });

    test('share button disabled without current item, shares current item URL', async () => {
        const shareMock = vi.fn(async () => {});
        Object.defineProperty(navigator, 'share', {value: shareMock, configurable: true});
        render(<GoogleSearchBar/>);
        const shareBtn = screen.getByLabelText('share');
        expect(shareBtn).toBeDisabled();

        await open(itemA);
        expect(screen.getByLabelText('share')).not.toBeDisabled();
        await act(async () => { fireEvent.click(screen.getByLabelText('share')); });

        expect(shareMock).toHaveBeenCalledTimes(1);
        const arg = shareMock.mock.calls[0][0];
        expect(arg.url).toContain('#/item/person/a');
        expect(arg.url).toBe(window.location.href);
    });

    test('falls back to clipboard copy when navigator.share absent', async () => {
        Object.defineProperty(navigator, 'share', {value: undefined, configurable: true});
        const writeText = vi.fn(async () => {});
        Object.defineProperty(navigator, 'clipboard', {value: {writeText}, configurable: true});
        render(<GoogleSearchBar/>);
        await open(itemA);
        await act(async () => { fireEvent.click(screen.getByLabelText('share')); });
        expect(writeText).toHaveBeenCalledWith(expect.stringContaining('#/item/person/a'));
    });
});
