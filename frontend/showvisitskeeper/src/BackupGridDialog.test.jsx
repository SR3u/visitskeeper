import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import {vi} from 'vitest';

vi.mock('./GridView', () => ({
    default: ({onItemClick}) => (
        <button onClick={() => onItemClick('backup-1.zip', 'backup')}>pick backup-1.zip</button>
    ),
}));

vi.mock('./backups', () => ({
    listBackups: vi.fn().mockResolvedValue([
        {id: 'backup-1.zip', name: 'backup-1.zip', size: 10, createdAt: '2026-12-07T10:00:00Z'},
    ]),
    downloadBackup: vi.fn().mockResolvedValue(true),
    restoreBackup: vi.fn().mockResolvedValue({restored: true}),
    uploadBackup: vi.fn(),
    backupName: (b) => b?.name || b?.id || '',
    backupId: (b) => b?.id || b?.name || '',
}));

import {downloadBackup, listBackups, restoreBackup} from './backups';
import BackupGridDialog from './BackupGridDialog';

// BackupUploadDialog использует uploadBackup; здесь не открываем его.

test('manage mode: download selected backup + upload button', async () => {
    render(<BackupGridDialog open mode="manage" onClose={() => {}}/>);

    expect(screen.getByRole('button', {name: 'Загрузить бэкап'})).toBeInTheDocument();
    const downloadButton = screen.getByRole('button', {name: 'Скачать бэкап'});
    expect(downloadButton).toBeDisabled();

    fireEvent.click(screen.getByRole('button', {name: 'pick backup-1.zip'}));
    expect(downloadButton).toBeEnabled();

    fireEvent.click(downloadButton);
    await waitFor(() => expect(downloadBackup).toHaveBeenCalledWith('backup-1.zip'));
});

test('restore mode: selection opens confirmation; restore disabled until code; cancel + restore', async () => {
    render(<BackupGridDialog open mode="restore" onClose={() => {}}/>);

    fireEvent.click(screen.getByRole('button', {name: 'pick backup-1.zip'}));

    // окно подтверждения
    expect(screen.getByText(/Восстановить из бэкапа/)).toBeInTheDocument();
    const restoreButton = screen.getByRole('button', {name: 'Восстановить'});
    expect(restoreButton).toBeDisabled();
    expect(screen.getByRole('button', {name: 'Отмена'})).toBeInTheDocument();

    const input = screen.getByLabelText(/Для восстановления введите/);
    const labelText = input.labels?.[0]?.textContent || '';
    const code = labelText.replace('Для восстановления введите', '').trim();
    fireEvent.change(input, {target: {value: code}});
    expect(restoreButton).toBeEnabled();

    fireEvent.click(restoreButton);
    await waitFor(() => expect(restoreBackup).toHaveBeenCalledWith('backup-1.zip'));
});

test('restore mode cancel from confirmation does not restore', () => {
    render(<BackupGridDialog open mode="restore" onClose={() => {}}/>);
    fireEvent.click(screen.getByRole('button', {name: 'pick backup-1.zip'}));
    restoreBackup.mockClear();

    // две кнопки «Отмена»: в окне бэкапов и в подтверждении; берём последнюю
    const cancels = screen.getAllByRole('button', {name: 'Отмена'});
    fireEvent.click(cancels[cancels.length - 1]);
    expect(restoreBackup).not.toHaveBeenCalled();
});
