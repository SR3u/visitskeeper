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
import {itemName} from './ItemViewUtil';

const ItemDeleteDialog = ({open, item, onClose, onConfirm}) => {
    const [value, setValue] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    const code = deleteCode(item?.id);

    useEffect(() => {
        if (open) {
            setValue('');
            setBusy(false);
            setError(null);
        }
    }, [open, item?.id]);

    const canDelete = confirmationCodeMatches(value, code);

    const handleConfirm = async () => {
        if (!canDelete || busy) {
            return;
        }
        setBusy(true);
        setError(null);
        try {
            await onConfirm?.();
            onClose?.();
        } catch (e) {
            setError(e?.message || 'Не удалось удалить');
        } finally {
            setBusy(false);
        }
    };

    return (
        <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="xs">
            <DialogTitle>Удаление</DialogTitle>
            <DialogContent>
                <DialogContentText sx={{mb: 2}}>
                    Удалить {itemName(item) || 'запись'}? Это действие нельзя отменить.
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

export default ItemDeleteDialog;
