import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import {vi} from 'vitest';

vi.mock('./AuthContext', () => ({
    useAuth: vi.fn(),
}));

vi.mock('./backups', () => ({
    createBackup: vi.fn().mockResolvedValue({id: 'b.zip', name: 'b.zip'}),
}));

vi.mock('./BackupGridDialog', () => ({
    default: ({open, mode}) => (open ? <div data-testid={`backup-grid-${mode}`}/> : null),
}));

import {useAuth} from './AuthContext';
import {createBackup} from './backups';
import ServerSettingsDialog from './ServerSettingsDialog';

test('admin sees backup and restore buttons', () => {
    useAuth.mockReturnValue({isAdmin: true, user: {role: 'ADMIN'}});
    render(<ServerSettingsDialog open onClose={() => {}}/>);

    expect(screen.getByRole('button', {name: 'Создать бэкап'})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Управление бэкапами'})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Восстановить из бэкапа'})).toBeInTheDocument();
});

test('non-admin does not see backup and restore buttons', () => {
    useAuth.mockReturnValue({isAdmin: false, user: {role: 'WRITE'}});
    render(<ServerSettingsDialog open onClose={() => {}}/>);

    expect(screen.queryByRole('button', {name: 'Создать бэкап'})).not.toBeInTheDocument();
    expect(screen.queryByRole('button', {name: 'Управление бэкапами'})).not.toBeInTheDocument();
    expect(screen.queryByRole('button', {name: 'Восстановить из бэкапа'})).not.toBeInTheDocument();
});

test('no auth provider means no backup buttons', () => {
    useAuth.mockImplementation(() => {
        throw new Error('no provider');
    });
    render(<ServerSettingsDialog open onClose={() => {}}/>);
    expect(screen.queryByRole('button', {name: 'Создать бэкап'})).not.toBeInTheDocument();
});

test('admin can create backup', async () => {
    useAuth.mockReturnValue({isAdmin: true, user: {role: 'ADMIN'}});
    render(<ServerSettingsDialog open onClose={() => {}}/>);

    fireEvent.click(screen.getByRole('button', {name: 'Создать бэкап'}));
    await waitFor(() => expect(createBackup).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole('status')).toHaveTextContent(/Бэкап создан/);
});

test('admin opens manage backups + restore from backup', () => {
    useAuth.mockReturnValue({isAdmin: true, user: {role: 'ADMIN'}});
    render(<ServerSettingsDialog open onClose={() => {}}/>);

    fireEvent.click(screen.getByRole('button', {name: 'Управление бэкапами'}));
    expect(screen.getByTestId('backup-grid-manage')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: 'Восстановить из бэкапа'}));
    expect(screen.getByTestId('backup-grid-restore')).toBeInTheDocument();
});
