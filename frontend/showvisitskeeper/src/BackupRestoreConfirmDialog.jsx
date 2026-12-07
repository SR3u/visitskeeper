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

export function randomUuid() {
    try {
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
            return crypto.randomUUID();
        }
    } catch (e) {
    }
    // fallback: случайный UUID v4
    const bytes = [];
    for (let i = 0; i < 16; i++) bytes.push(Math.floor(Math.random() * 256));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Окно подтверждения восстановления из бэкапа.
 * Кнопка «Восстановить» неактивна, пока не введён код подтверждения
 * (как при удалении сущности; UUID выбирается случайный при открытии окна).
 */
const BackupRestoreConfirmDialog = ({open, backupName, onClose, onConfirm}) => {
    const [value, setValue] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);
    const [confirmationId, setConfirmationId] = useState(() => randomUuid());

    // случайный UUID выбирается при каждом открытии окна
    useEffect(() => {
        if (open) {
            setValue('');
            setBusy(false);
            setError(null);
            setConfirmationId(randomUuid());
        }
    }, [open, backupName]);

    const code = deleteCode(confirmationId);
    const canRestore = confirmationCodeMatches(value, code);

    const handleConfirm = async () => {
        if (!canRestore || busy) return;
        setBusy(true);
        setError(null);
        try {
            await onConfirm?.(backupName);
            onClose?.();
        } catch (e) {
            setError(e?.message || 'Не удалось восстановить из бэкапа');
        } finally {
            setBusy(false);
        }
    };

    return (
        <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="xs">
            <DialogTitle>Восстановление из бэкапа</DialogTitle>
            <DialogContent>
                <DialogContentText sx={{mb: 2}}>
                    Восстановить из бэкапа{backupName ? ` «${backupName}»` : ''}?
                    Текущие данные будут заменены. Это действие нельзя отменить.
                </DialogContentText>
                <TextField
                    autoFocus
                    fullWidth
                    label={`Для восстановления введите ${code}`}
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
                    disabled={!canRestore || busy}
                >
                    Восстановить
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default BackupRestoreConfirmDialog;
