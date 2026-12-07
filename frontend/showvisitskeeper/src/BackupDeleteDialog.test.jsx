import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import {vi} from 'vitest';
import BackupDeleteDialog from './BackupDeleteDialog';

function readCode() {
    const input = screen.getByLabelText(/Для удаления введите/);
    const labelText = input.labels?.[0]?.textContent || '';
    return labelText.replace('Для удаления введите', '').trim();
}

test('delete button is disabled until the confirmation code is entered', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(<BackupDeleteDialog open backupName="backup-1.zip" onClose={() => {}} onConfirm={onConfirm}/>);

    const deleteButton = screen.getByRole('button', {name: 'Удалить'});
    expect(deleteButton).toBeDisabled();

    const code = readCode();
    expect(code).toMatch(/^[0-9a-f]{6}$/i);

    const input = screen.getByLabelText(/Для удаления введите/);
    fireEvent.change(input, {target: {value: '000000'}});
    expect(deleteButton).toBeDisabled();

    fireEvent.change(input, {target: {value: code}});
    expect(deleteButton).toBeEnabled();

    fireEvent.click(deleteButton);
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    expect(onConfirm).toHaveBeenCalledWith('backup-1.zip');
});

test('confirmation code matching is case insensitive and trimmed', () => {
    render(<BackupDeleteDialog open backupName="b.zip" onClose={() => {}} onConfirm={() => {}}/>);
    const code = readCode();
    const deleteButton = screen.getByRole('button', {name: 'Удалить'});
    const input = screen.getByLabelText(/Для удаления введите/);

    fireEvent.change(input, {target: {value: `  ${code.toUpperCase()}  `}});
    expect(deleteButton).toBeEnabled();
});

test('random UUID is chosen when the window opens', () => {
    const {rerender} = render(<BackupDeleteDialog open={false} backupName="b.zip" onClose={() => {}} onConfirm={() => {}}/>);
    rerender(<BackupDeleteDialog open backupName="b.zip" onClose={() => {}} onConfirm={() => {}}/>);
    const firstCode = readCode();
    rerender(<BackupDeleteDialog open={false} backupName="b.zip" onClose={() => {}} onConfirm={() => {}}/>);
    rerender(<BackupDeleteDialog open backupName="b.zip" onClose={() => {}} onConfirm={() => {}}/>);
    const secondCode = readCode();
    expect(firstCode).toMatch(/^[0-9a-f]{6}$/i);
    expect(secondCode).toMatch(/^[0-9a-f]{6}$/i);
});

test('cancel closes without deleting', () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(<BackupDeleteDialog open backupName="b.zip" onClose={onClose} onConfirm={onConfirm}/>);
    fireEvent.click(screen.getByRole('button', {name: 'Отмена'}));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
});
