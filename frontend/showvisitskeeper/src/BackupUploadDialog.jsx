import React, {useRef, useState} from 'react';
import {Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography} from '@mui/material';
import {UploadIcon} from 'lucide-react';
import {uploadBackup} from './backups';

/**
 * Окно загрузки бэкапа с поддержкой drag and drop. Формат — ZIP-архив.
 * По завершении загрузки вызывается `onUploaded(backupInfo)`.
 */
const BackupUploadDialog = ({open, onClose, onUploaded, title = 'Загрузка бэкапа'}) => {
    const [dragActive, setDragActive] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const resetAndClose = () => {
        if (busy) return;
        setError('');
        onClose?.();
    };

    const handleFile = async (file) => {
        if (!file || busy) return;
        setError('');
        const name = file.name || '';
        if (name && !name.toLowerCase().endsWith('.zip')) {
            setError('Поддерживаются только ZIP-архивы (.zip)');
            return;
        }
        setBusy(true);
        try {
            const backup = await uploadBackup(file);
            setError('');
            onUploaded?.(backup);
        } catch (e) {
            setError(e?.message || 'Не удалось загрузить бэкап');
        } finally {
            setBusy(false);
        }
    };

    const handleDrop = (event) => {
        event.preventDefault();
        event.stopPropagation();
        setDragActive(false);
        if (busy) return;
        const files = event.dataTransfer?.files;
        if (files && files.length > 0) {
            handleFile(files[0]);
        }
    };

    const handleDragOver = (event) => {
        event.preventDefault();
        event.stopPropagation();
        setDragActive(true);
    };

    const handleDragLeave = (event) => {
        event.preventDefault();
        event.stopPropagation();
        setDragActive(false);
    };

    return (
        <Dialog open={open} onClose={resetAndClose} fullWidth maxWidth="sm">
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <Box
                    data-testid="backup-drop-zone"
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragEnter={handleDragOver}
                    onDragLeave={handleDragLeave}
                    sx={{
                        mt: 1,
                        p: 3,
                        borderRadius: 1,
                        border: '2px dashed',
                        borderColor: dragActive ? 'primary.main' : 'divider',
                        bgcolor: dragActive ? 'action.hover' : 'transparent',
                        transition: 'background-color 0.15s, border-color 0.15s',
                        textAlign: 'center',
                    }}
                >
                    <Stack spacing={2} alignItems="center">
                        <UploadIcon/>
                        <Typography variant="body2" color="text.secondary">
                            Перетащите ZIP-архив бэкапа сюда или выберите файл
                        </Typography>
                        <Button
                            variant="contained"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={busy}
                        >
                            Выбрать файл
                        </Button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".zip,application/zip,application/x-zip-compressed"
                            hidden
                            data-testid="backup-file-input"
                            onChange={(event) => {
                                const file = event.target.files?.[0];
                                event.target.value = '';
                                handleFile(file);
                            }}
                        />
                        {error && (
                            <Typography color="error" variant="body2" role="alert">
                                {error}
                            </Typography>
                        )}
                        {busy && (
                            <Typography color="text.secondary" variant="body2">
                                Загрузка…
                            </Typography>
                        )}
                    </Stack>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={resetAndClose} disabled={busy}>Отмена</Button>
            </DialogActions>
        </Dialog>
    );
};

export default BackupUploadDialog;
