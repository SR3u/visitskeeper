import React, {useEffect, useState} from 'react';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    TextField,
} from '@mui/material';
import {confirmationCodeMatches, deleteCode} from './util';
import {randomUuid} from './BackupRestoreConfirmDialog';

/**
 * Окно подтверждения удаления бэкапа.
 * Кнопка «Удалить» неактивна, пока не введён код подтверждения;
 * код — как при удалении сущности; случайный UUID выбирается при открытии окна.
 */
const BackupDeleteDialog = ({open, backupName, onClose, onConfirm}) => {
    const [value, setValue] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);
    const [confirmationId, setConfirmationId] = useState(() => randomUuid());

    useEffect(() => {
        if (open) {
            setValue('');
            setBusy(false);
            setError(null);
            setConfirmationId(randomUuid());
        }
    }, [open, backupName]);

    const code = deleteCode(confirmationId);
    const canDelete = confirmationCodeMatches(value, code);

    const handleConfirm = async () => {
        if (!canDelete || busy) return;
        setBusy(true);
        setError(null);
        try {
            await onConfirm?.(backupName);
            onClose?.();
        } catch (e) {
            setError(e?.message || 'Не удалось удалить бэкап');
        } finally {
            setBusy(false);
        }
    };

    return (
        <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="xs">
            <DialogTitle>Удаление бэкапа</DialogTitle>
            <DialogContent>
                <DialogContentText sx={{mb: 2}}>
                    Удалить бэкап{backupName ? ` «${backupName}»` : ''}? Это действие нельзя отменить.
                </DialogContentText>
                <TextField
                    autoFocus
                    fullWidth
                    label={`Для удаления введите ${code}`}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    disabled={busy}
                    error={!!error}
                    helperText={error}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={busy}>Отмена</Button>
                <Button
                    color="error"
                    variant="contained"
                    onClick={handleConfirm}
                    disabled={!canDelete || busy}
                >
                    Удалить
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default BackupDeleteDialog;
