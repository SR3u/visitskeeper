import {render, screen, fireEvent} from '@testing-library/react';
import {vi} from 'vitest';
import UserMenu from './UserMenu';
import {ThemeProvider} from './ThemeContext';

const useAuthMock = vi.fn();

vi.mock('./AuthContext', () => ({
    useAuth: () => useAuthMock(),
}));

function renderMenu() {
    render(
        <ThemeProvider>
            <UserMenu/>
        </ThemeProvider>
    );
    fireEvent.click(screen.getByLabelText('user menu'));
}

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
