import React, {useState} from 'react';
import {Box, Button, Stack, Typography} from '@mui/material';
import {imageSrc, placeholderImageUrl} from './imageUtils';
import ImageChangeDialog from './ImageChangeDialog';

/**
 * Поле картинки для окон редактирования: показывает картинку (или плейсхолдер)
 * и кнопку, открывающую окно изменения картинки. Вместо url/id показывается сама картинка.
 */
const ImageField = ({value, onChange, kind = 'unknown', label = 'Картинка', disabled = false}) => {
    const [dialogOpen, setDialogOpen] = useState(false);
    const src = imageSrc(value, kind);
    const placeholderSrc = placeholderImageUrl(kind);

    return (
        <Box sx={{display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap'}}>
            <Box
                component="img"
                src={src}
                alt={label}
                onError={(e) => {
                    if (e.currentTarget.src !== placeholderSrc) {
                        e.currentTarget.src = placeholderSrc;
                    }
                }}
                sx={{
                    width: 96,
                    height: 96,
                    objectFit: 'cover',
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.default',
                    flexShrink: 0,
                }}
            />
            <Stack spacing={0.5} alignItems="flex-start">
                {label && (
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                )}
                <Button
                    variant="outlined"
                    size="small"
                    onClick={() => setDialogOpen(true)}
                    disabled={disabled}
                >
                    Изменить картинку
                </Button>
            </Stack>
            <ImageChangeDialog
                open={dialogOpen}
                current={value}
                kind={kind}
                onClose={() => setDialogOpen(false)}
                onChange={(newValue) => {
                    onChange?.(newValue);
                }}
            />
        </Box>
    );
};

export default ImageField;
