import {render, screen, fireEvent, waitFor, within} from '@testing-library/react';
import {beforeEach, vi} from 'vitest';
import UserMenu from './UserMenu';
import {ThemeProvider} from './ThemeContext';
import {fetchItem} from './util';

const useAuthMock = vi.fn();

vi.mock('./AuthContext', () => ({
    useAuth: () => useAuthMock(),
}));

vi.mock('./util', async (importOriginal) => ({
    ...(await importOriginal()),
    fetchItem: vi.fn(),
    fetchSearch: vi.fn(async () => ({content: [], pages: {pages: 0, items: 0, page: 0}})),
}));

function renderMenu(props = {}) {
    render(
        <ThemeProvider>
            <UserMenu {...props}/>
        </ThemeProvider>
    );
    fireEvent.click(screen.getByLabelText('user menu'));
}

beforeEach(() => {
    vi.clearAllMocks();
});

test('normal user sees edit-self but not user management', () => {
    useAuthMock.mockReturnValue({
        user: {id: '1', username: 'bob', role: 'READ'},
        isAdmin: false,
        logout: vi.fn(),
        refresh: vi.fn(),
    });
    renderMenu();
    expect(screen.getByText('Редактировать профиль')).toBeInTheDocument();
    expect(screen.getByText('Настройки')).toBeInTheDocument();
    expect(screen.queryByText('Настройки сервера')).not.toBeInTheDocument();
    expect(screen.queryByText('Создание и редактирование других пользователей')).not.toBeInTheDocument();
    expect(screen.getByText('Выход')).toBeInTheDocument();
});

test('admin sees user management', () => {
    useAuthMock.mockReturnValue({
        user: {id: '1', username: 'admin', role: 'ADMIN'},
        isAdmin: true,
        logout: vi.fn(),
        refresh: vi.fn(),
    });
    renderMenu();
    expect(screen.getByText('Редактировать профиль')).toBeInTheDocument();
    expect(screen.getByText('Настройки')).toBeInTheDocument();
    expect(screen.getByText('Настройки сервера')).toBeInTheDocument();
    expect(screen.getByText('Создание и редактирование других пользователей')).toBeInTheDocument();
});

test('settings menu opens settings dialog', () => {
    useAuthMock.mockReturnValue({
        user: {id: '1', username: 'bob', role: 'READ'},
        isAdmin: false,
        logout: vi.fn(),
        refresh: vi.fn(),
    });
    renderMenu();
    fireEvent.click(screen.getByText('Настройки'));
    expect(screen.getByText('Настройки', {selector: 'span'})).toBeInTheDocument();
    expect(screen.getByLabelText('Тема')).toBeInTheDocument();
});

test('admin server settings menu opens server settings dialog', () => {
    useAuthMock.mockReturnValue({
        user: {id: '1', username: 'admin', role: 'ADMIN'},
        isAdmin: true,
        logout: vi.fn(),
        refresh: vi.fn(),
    });
    renderMenu();
    fireEvent.click(screen.getByText('Настройки сервера'));
    expect(screen.getByText('Настройки сервера', {selector: 'span'})).toBeInTheDocument();
});

test('non-admin does not see server settings', () => {
    useAuthMock.mockReturnValue({
        user: {id: '1', username: 'bob', role: 'WRITE'},
        isAdmin: false,
        logout: vi.fn(),
        refresh: vi.fn(),
    });
    renderMenu();
    expect(screen.queryByText('Настройки сервера')).not.toBeInTheDocument();
});

test('associated person uses full name first, avatar, and opens person', async () => {
    const onOpenPerson = vi.fn();
    fetchItem.mockResolvedValue({
        id: 'person-1',
        fullName: 'Иван Иванов',
        shortName: 'Иван',
        avatarUrl: '/images/avatar',
    });
    useAuthMock.mockReturnValue({
        user: {id: '1', username: 'bob', role: 'READ', personId: 'person-1'},
        isAdmin: false,
        logout: vi.fn(),
        refresh: vi.fn(),
    });
    renderMenu({onOpenPerson});

    const item = await screen.findByRole('menuitem', {name: 'Иван Иванов'});
    expect(fetchItem).toHaveBeenCalledWith('person-1', 'person');
    expect(screen.queryByText('Иван')).not.toBeInTheDocument();
    const avatar = item.querySelector('img');
    expect(avatar).toBeInTheDocument();
    expect(avatar?.getAttribute('src')).toContain('/images/avatar');

    fireEvent.click(item);
    expect(onOpenPerson).toHaveBeenCalledWith('person-1');
});

test('associated person falls back to short name', async () => {
    fetchItem.mockResolvedValue({id: 'person-1', fullName: '', shortName: 'Иван'});
    useAuthMock.mockReturnValue({
        user: {id: '1', username: 'bob', role: 'READ', personId: 'person-1'},
        isAdmin: false,
        logout: vi.fn(),
        refresh: vi.fn(),
    });
    renderMenu();

    expect(await screen.findByRole('menuitem', {name: 'Иван'})).toBeInTheDocument();
});

test('associated person falls back to id', async () => {
    fetchItem.mockRejectedValue(new Error('not found'));
    useAuthMock.mockReturnValue({
        user: {id: '1', username: 'bob', role: 'READ', personId: 'person-42'},
        isAdmin: false,
        logout: vi.fn(),
        refresh: vi.fn(),
    });
    renderMenu();

    expect(await screen.findByRole('menuitem', {name: 'person-42'})).toBeInTheDocument();
});

test('no associated person renders no person item', () => {
    useAuthMock.mockReturnValue({
        user: {id: '1', username: 'bob', role: 'READ', personId: null},
        isAdmin: false,
        logout: vi.fn(),
        refresh: vi.fn(),
    });
    renderMenu();

    expect(screen.queryByText('person-1')).not.toBeInTheDocument();
    expect(fetchItem).not.toHaveBeenCalledWith('person-1', 'person');
});

const openProfilePersonSearch = async () => {
    fireEvent.click(screen.getByText('Редактировать профиль'));
    fireEvent.click(await screen.findByRole('button', {name: 'Соответствующий человек (PERSON)'}));
    await waitFor(() => expect(screen.getByRole('button', {name: 'Закрыть и применить'})).toBeInTheDocument());
    return screen.getByRole('dialog');
};

test('READ в профиле не видит кнопку «+» в поиске person', async () => {
    useAuthMock.mockReturnValue({
        user: {id: '1', username: 'bob', role: 'READ'},
        isAdmin: false,
        canWrite: false,
        logout: vi.fn(),
        refresh: vi.fn(),
    });
    renderMenu();

    const selectDialog = await openProfilePersonSearch();
    expect(within(selectDialog).queryByRole('button', {name: 'Создать'})).not.toBeInTheDocument();
});

test('WRITE в профиле видит кнопку «+» в поиске person', async () => {
    useAuthMock.mockReturnValue({
        user: {id: '1', username: 'writer', role: 'WRITE'},
        isAdmin: false,
        canWrite: true,
        logout: vi.fn(),
        refresh: vi.fn(),
    });
    renderMenu();

    const selectDialog = await openProfilePersonSearch();
    expect(within(selectDialog).getByRole('button', {name: 'Создать'})).toBeInTheDocument();
});

test('ADMIN в профиле видит кнопку «+» в поиске person', async () => {
    useAuthMock.mockReturnValue({
        user: {id: '1', username: 'admin', role: 'ADMIN'},
        isAdmin: true,
        canWrite: true,
        logout: vi.fn(),
        refresh: vi.fn(),
    });
    renderMenu();

    const selectDialog = await openProfilePersonSearch();
    expect(within(selectDialog).getByRole('button', {name: 'Создать'})).toBeInTheDocument();
});
