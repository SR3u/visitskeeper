import React, {useEffect, useMemo, useState} from 'react';
import {Box, Button, Dialog, IconButton, Stack, Typography} from '@mui/material';
import {ArrowLeftIcon, ArrowRightIcon, XIcon} from 'lucide-react';
import {initialFormFor, buildPayloadForKind} from './itemForm';
import ItemMergeConfirmDialog from './ItemMergeConfirmDialog';
import {
    KIND_TITLES,
    MERGE_FIELDS,
    cloneValue,
    fieldValuesEqual,
    renderMergeValue,
} from './mergeUtils';

const DIFFERENT_SX = {
    bgcolor: 'warning.light',
};

const SAME_SX = {};

/**
 * Окно слияния двух сущностей одного типа.
 * Слева — текущая сущность, справа — выбранная. Поля с различиями подсвечиваются;
 * кнопки-стрелки переносят значение поля в ту или иную сущность.
 * Внизу: «Оставить левую», «Отмена», «Оставить правую»; «Оставить…» требует подтверждения.
 */
const ItemMergeDialog = ({open, kind, leftItem, rightItem, onCancel, onKeepLeft, onKeepRight}) => {
    const fields = MERGE_FIELDS[kind] || [];
    const [left, setLeft] = useState(() => initialFormFor(kind, leftItem));
    const [right, setRight] = useState(() => initialFormFor(kind, rightItem));
    const [confirmSide, setConfirmSide] = useState(null); // 'left' | 'right' | null

    useEffect(() => {
        if (!open) {
            return;
        }
        setLeft(initialFormFor(kind, leftItem));
        setRight(initialFormFor(kind, rightItem));
        setConfirmSide(null);
    }, [open, kind, leftItem, rightItem]);

    const copyField = (key, fromSide) => {
        if (fromSide === 'left') {
            // кнопка «вправо»: перенос значения левой сущности в правую
            setRight((prev) => ({...prev, [key]: cloneValue(left[key])}));
        } else {
            // кнопка «влево»: перенос значения правой сущности в левую
            setLeft((prev) => ({...prev, [key]: cloneValue(right[key])}));
        }
    };

    const diffFlags = useMemo(() => {
        const flags = {};
        for (const field of fields) {
            flags[field.key] = !fieldValuesEqual(left[field.key], right[field.key], field.type);
        }
        return flags;
    }, [fields, left, right]);

    const buildConfirmPayload = (side) => buildPayloadForKind(kind, side === 'left' ? left : right);

    const titleKind = KIND_TITLES[kind] || kind;

    return (
        <Dialog open={open} onClose={onCancel} fullWidth maxWidth="lg">
            <Box sx={{p: {xs: 1, sm: 2}, maxHeight: '90vh', overflow: 'auto'}}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{mb: 2}}>
                    <Typography variant="h6">
                        Слияние {titleKind}
                    </Typography>
                    <IconButton onClick={onCancel} aria-label="Закрыть">
                        <XIcon/>
                    </IconButton>
                </Stack>

                {/* Заголовки колонок */}
                <Box sx={{display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 1, mb: 0.5, px: 1}}>
                    <Typography variant="subtitle2" sx={{textAlign: 'center'}}>Текущая (левая)</Typography>
                    <Box/>
                    <Typography variant="subtitle2" sx={{textAlign: 'center'}}>Выбранная (правая)</Typography>
                </Box>

                <Stack spacing={1}>
                    {fields.map((field) => {
                        const different = diffFlags[field.key];
                        const fieldSx = different ? DIFFERENT_SX : SAME_SX;
                        return (
                            <Box key={field.key} sx={{display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 1, alignItems: 'center'}}>
                                <Box sx={{p: 1, borderRadius: 1, minHeight: 40, ...fieldSx}} data-different={different}>
                                    <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                                        {field.label}
                                    </Typography>
                                    <Typography sx={{whiteSpace: 'pre-wrap', wordBreak: 'break-word'}}>
                                        {renderMergeValue(left[field.key], field, kind)}
                                    </Typography>
                                </Box>
                                <Stack spacing={0.5}>
                                    <IconButton
                                        size="small"
                                        aria-label={`Перенести влево: ${field.label}`}
                                        title={`Перенести влево: ${field.label}`}
                                        onClick={() => copyField(field.key, 'right')}
                                    >
                                        <ArrowLeftIcon size={18}/>
                                    </IconButton>
                                    <IconButton
                                        size="small"
                                        aria-label={`Перенести вправо: ${field.label}`}
                                        title={`Перенести вправо: ${field.label}`}
                                        onClick={() => copyField(field.key, 'left')}
                                    >
                                        <ArrowRightIcon size={18}/>
                                    </IconButton>
                                </Stack>
                                <Box sx={{p: 1, borderRadius: 1, minHeight: 40, ...fieldSx}} data-different={different}>
                                    <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                                        {field.label}
                                    </Typography>
                                    <Typography sx={{whiteSpace: 'pre-wrap', wordBreak: 'break-word'}}>
                                        {renderMergeValue(right[field.key], field, kind)}
                                    </Typography>
                                </Box>
                            </Box>
                        );
                    })}
                </Stack>

                <Box sx={{display: 'flex', gap: 2, justifyContent: 'space-between', mt: 3, flexWrap: 'wrap'}}>
                    <Button
                        variant="contained"
                        onClick={() => setConfirmSide('left')}
                        disabled={!leftItem}
                    >
                        Оставить левую
                    </Button>
                    <Button onClick={onCancel}>
                        Отмена
                    </Button>
                    <Button
                        variant="contained"
                        onClick={() => setConfirmSide('right')}
                        disabled={!rightItem}
                    >
                        Оставить правую
                    </Button>
                </Box>
            </Box>

            <ItemMergeConfirmDialog
                open={open && confirmSide != null}
                keepSide={confirmSide || 'left'}
                leftItem={leftItem}
                rightItem={rightItem}
                onCancel={() => setConfirmSide(null)}
                onConfirm={async () => {
                    const payload = buildConfirmPayload(confirmSide || 'left');
                    if (confirmSide === 'right') {
                        await onKeepRight?.(payload);
                    } else {
                        await onKeepLeft?.(payload);
                    }
                }}
            />
        </Dialog>
    );
};

export default ItemMergeDialog;
