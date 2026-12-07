import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import {vi} from 'vitest';

vi.mock('./backups', () => ({
    uploadBackup: vi.fn(),
}));

import {uploadBackup} from './backups';
import BackupUploadDialog from './BackupUploadDialog';

test('drag and drop upload of a zip backup', async () => {
    uploadBackup.mockResolvedValue({id: 'backup-1.zip', name: 'backup-1.zip'});
    const onUploaded = vi.fn();
    render(<BackupUploadDialog open onClose={() => {}} onUploaded={onUploaded}/>);

    const zone = screen.getByTestId('backup-drop-zone');
    const file = new File(['zip-bytes'], 'backup-1.zip', {type: 'application/zip'});

    fireEvent.drop(zone, {dataTransfer: {files: [file]}});

    await waitFor(() => expect(uploadBackup).toHaveBeenCalledTimes(1));
    expect(uploadBackup).toHaveBeenCalledWith(file);
    await waitFor(() => expect(onUploaded).toHaveBeenCalledWith({id: 'backup-1.zip', name: 'backup-1.zip'}));
});

test('non-zip files are rejected', async () => {
    uploadBackup.mockClear();
    render(<BackupUploadDialog open onClose={() => {}} onUploaded={() => {}}/>);

    const zone = screen.getByTestId('backup-drop-zone');
    const file = new File(['x'], 'notes.txt', {type: 'text/plain'});
    fireEvent.drop(zone, {dataTransfer: {files: [file]}});

    expect(await screen.findByRole('alert')).toHaveTextContent(/ZIP/);
    expect(uploadBackup).not.toHaveBeenCalled();
});

test('file input uploads a zip backup', async () => {
    uploadBackup.mockResolvedValue({name: 'x.zip'});
    const onUploaded = vi.fn();
    render(<BackupUploadDialog open onClose={() => {}} onUploaded={onUploaded}/>);

    const input = screen.getByTestId('backup-file-input');
    const file = new File(['zip'], 'x.zip', {type: 'application/zip'});
    fireEvent.change(input, {target: {files: [file]}});

    await waitFor(() => expect(onUploaded).toHaveBeenCalled());
});
