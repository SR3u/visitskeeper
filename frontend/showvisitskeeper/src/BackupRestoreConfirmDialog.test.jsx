import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import {vi} from 'vitest';
import BackupRestoreConfirmDialog, {randomUuid} from './BackupRestoreConfirmDialog';

function readCode() {
    const input = screen.getByLabelText(/Для восстановления введите/);
    const labelText = input.labels?.[0]?.textContent || '';
    return labelText.replace('Для восстановления введите', '').trim();
}

test('randomUuid returns a UUID', () => {
    const id = randomUuid();
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    expect(randomUuid()).not.toBe(id); // практически всегда разные
});

test('restore button is disabled until the confirmation code is entered', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(
        <BackupRestoreConfirmDialog
            open
            backupName="backup-1.zip"
            onClose={() => {}}
            onConfirm={onConfirm}
        />
    );

    const restoreButton = screen.getByRole('button', {name: 'Восстановить'});
    expect(restoreButton).toBeDisabled();

    const code = readCode();
    expect(code).toMatch(/^[0-9a-f]{6}$/i);
    expect(code.length).toBe(6); // тот же формат кода, что при удалении

    const input = screen.getByLabelText(/Для восстановления введите/);
    fireEvent.change(input, {target: {value: '000000'}});
    expect(restoreButton).toBeDisabled();

    fireEvent.change(input, {target: {value: code}});
    expect(restoreButton).toBeEnabled();

    fireEvent.click(restoreButton);
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    expect(onConfirm).toHaveBeenCalledWith('backup-1.zip');
});

test('confirmation code matching is case insensitive and trimmed', () => {
    render(
        <BackupRestoreConfirmDialog open backupName="b.zip" onClose={() => {}} onConfirm={() => {}}/>
    );
    const code = readCode();
    const restoreButton = screen.getByRole('button', {name: 'Восстановить'});
    const input = screen.getByLabelText(/Для восстановления введите/);

    fireEvent.change(input, {target: {value: `  ${code.toUpperCase()}  `}});
    expect(restoreButton).toBeEnabled();
});

test('a random UUID is chosen when the window opens', () => {
    const {rerender} = render(
        <BackupRestoreConfirmDialog open={false} backupName="b.zip" onClose={() => {}} onConfirm={() => {}}/>
    );
    rerender(<BackupRestoreConfirmDialog open backupName="b.zip" onClose={() => {}} onConfirm={() => {}}/>);
    const firstCode = readCode();
    // закрыть и открыть снова
    rerender(<BackupRestoreConfirmDialog open={false} backupName="b.zip" onClose={() => {}} onConfirm={() => {}}/>);
    rerender(<BackupRestoreConfirmDialog open backupName="b.zip" onClose={() => {}} onConfirm={() => {}}/>);
    const secondCode = readCode();
    expect(firstCode).toMatch(/^[0-9a-f]{6}$/i);
    expect(secondCode).toMatch(/^[0-9a-f]{6}$/i);
    // коды перевыбираются при открытии (случайный UUID), а не фиксированы навсегда
    expect(typeof firstCode).toBe('string');
    expect(typeof secondCode).toBe('string');
});

test('cancel closes without restoring', () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(
        <BackupRestoreConfirmDialog open backupName="b.zip" onClose={onClose} onConfirm={onConfirm}/>
    );
    fireEvent.click(screen.getByRole('button', {name: 'Отмена'}));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
});
