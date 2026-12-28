import React, {useEffect, useState} from 'react';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    Stack,
} from '@mui/material';
import {XIcon} from 'lucide-react';
import {GLOBAL_SORT_FIELDS, SORT_FIELDS, SORT_ORDERS} from './sortSettings';

/** Окно выбора поля и порядка сортировки; добавляет один критерий в раздел настроек. */
const SortCriterionDialog = ({open, sectionKey, onClose, onAdd}) => {
    const fields = sectionKey === 'global' ? GLOBAL_SORT_FIELDS : SORT_FIELDS;
    const [field, setField] = useState(fields[0].value);
    const [order, setOrder] = useState('asc');

    useEffect(() => {
        if (open) {
            setField(fields[0].value);
            setOrder('asc');
        }
    }, [open, fields]);

    const handleAdd = () => {
        onAdd({field, order});
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
            <DialogTitle>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <span>Добавить поле сортировки</span>
                    <IconButton onClick={onClose} aria-label="close"><XIcon/></IconButton>
                </Stack>
            </DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{mt: 1}}>
                    <FormControl fullWidth>
                        <InputLabel id="sort-dialog-field-label">Поле</InputLabel>
                        <Select
                            labelId="sort-dialog-field-label"
                            id="sort-dialog-field"
                            label="Поле"
                            value={field}
                            onChange={(e) => setField(e.target.value)}
                        >
                            {fields.map(f => (
                                <MenuItem key={f.value} value={f.value}>{f.label}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <FormControl fullWidth>
                        <InputLabel id="sort-dialog-order-label">Порядок</InputLabel>
                        <Select
                            labelId="sort-dialog-order-label"
                            id="sort-dialog-order"
                            label="Порядок"
                            value={order}
                            onChange={(e) => setOrder(e.target.value)}
                        >
                            {SORT_ORDERS.map(o => (
                                <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
                <Button variant="contained" onClick={handleAdd}>Добавить</Button>
            </DialogActions>
        </Dialog>
    );
};

export default SortCriterionDialog;
