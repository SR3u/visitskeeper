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
import {nestedName} from './mergeUtils';

/**
 * Окно подтверждения слияния (аналогично окну удаления):
 * требуется ввести код — последние 6 символов UUID удаляемой сущности без дефисов.
 */
const ItemMergeConfirmDialog = ({open, keepSide, leftItem, rightItem, onCancel, onConfirm}) => {
    const [value, setValue] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    const keepLeft = keepSide === 'left';
    const keptItem = keepLeft ? leftItem : rightItem;
    const removedItem = keepLeft ? rightItem : leftItem;
    const removedId = removedItem?.id;
    const code = deleteCode(removedId);

    useEffect(() => {
        if (open) {
            setValue('');
            setBusy(false);
            setError(null);
        }
    }, [open, removedId]);

    const canConfirm = confirmationCodeMatches(value, code);

    const handleConfirm = async () => {
        if (!canConfirm || busy) {
            return;
        }
        setBusy(true);
        setError(null);
        try {
            await onConfirm?.();
        } catch (e) {
            setError(e?.message || 'Не удалось выполнить слияние');
        } finally {
            setBusy(false);
        }
    };

    const title = keepLeft ? 'Оставить левую' : 'Оставить правую';

    return (
        <Dialog open={open} onClose={busy ? undefined : onCancel} fullWidth maxWidth="xs">
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <DialogContentText sx={{mb: 2}}>
                    Сохранить изменения в {nestedName(keptItem) || 'оставшейся сущности'} и удалить{' '}
                    {nestedName(removedItem) || 'другую сущность'}? Все ссылки на удаляемую сущность будут перенесены
                    на оставшуюся. Это действие нельзя отменить.
                </DialogContentText>
                <TextField
                    autoFocus
                    fullWidth
                    label={`Для подтверждения введите ${code}`}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    disabled={busy}
                    error={!!error}
                    helperText={error}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onCancel} disabled={busy}>Отмена</Button>
                <Button
                    color="error"
                    variant="contained"
                    onClick={handleConfirm}
                    disabled={!canConfirm || busy}
                >
                    {title}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ItemMergeConfirmDialog;
