import React, {useRef, useState} from 'react';
import {Box, Button, Dialog, IconButton, Stack, TextField, Typography} from '@mui/material';
import {XIcon} from 'lucide-react';
import {imageSrc, placeholderImageUrl, uploadImageFile, uploadImageUrl, uploadedImageUrl} from './imageUtils';

/**
 * Окно изменения картинки.
 * Показывает текущую картинку (или плейсхолдер) и две кнопки:
 * «Загрузить из файла» и «Загрузить по ссылке». Поддерживает drag and drop.
 */
const ImageChangeDialog = ({open, current, kind = 'unknown', onClose, onChange}) => {
    const [linkUrl, setLinkUrl] = useState('');
    const [dragActive, setDragActive] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const currentSrc = imageSrc(current, kind);
    const placeholderSrc = placeholderImageUrl(kind);

    const resetAndClose = () => {
        setError('');
        setLinkUrl('');
        onClose?.();
    };

    const finishWith = async (uploadPromise) => {
        setBusy(true);
        setError('');
        try {
            const info = await uploadPromise;
            const url = uploadedImageUrl(info);
            if (url) {
                onChange?.(url);
            }
            setLinkUrl('');
            onClose?.();
        } catch (e) {
            setError(e?.message || 'Не удалось загрузить картинку');
        } finally {
            setBusy(false);
        }
    };

    const handleFile = (file) => {
        if (!file) return;
        finishWith(uploadImageFile(file));
    };

    const handleUploadLink = () => {
        const url = (linkUrl || '').trim();
        if (!url) {
            setError('Введите ссылку на картинку');
            return;
        }
        finishWith(uploadImageUrl(url));
    };

    const extractDroppedUrl = (dataTransfer) => {
        if (!dataTransfer) return '';
        const uriList = dataTransfer.getData?.('text/uri-list') || '';
        const plain = dataTransfer.getData?.('text/plain') || dataTransfer.getData?.('text') || '';
        const raw = uriList || plain;
        return (raw || '')
            .split(/\r?\n/)
            .map((line) => line.trim())
            .find((line) => line && !line.startsWith('#')) || '';
    };

    const handleDrop = (event) => {
        event.preventDefault();
        event.stopPropagation();
        setDragActive(false);
        if (busy) return;
        const files = event.dataTransfer?.files;
        if (files && files.length > 0) {
            const file = files[0];
            handleFile(file);
            return;
        }
        const url = extractDroppedUrl(event.dataTransfer);
        if (url) {
            setLinkUrl(url);
            finishWith(uploadImageUrl(url));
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
            <Box sx={{p: {xs: 1, sm: 2}}}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{mb: 2}}>
                    <Typography variant="h6">Изменение картинки</Typography>
                    <IconButton onClick={resetAndClose} aria-label="Закрыть">
                        <XIcon/>
                    </IconButton>
                </Stack>
                <Box
                    data-testid="image-drop-zone"
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragEnter={handleDragOver}
                    onDragLeave={handleDragLeave}
                    sx={{
                        p: 2,
                        borderRadius: 1,
                        border: '2px dashed',
                        borderColor: dragActive ? 'primary.main' : 'divider',
                        bgcolor: dragActive ? 'action.hover' : 'transparent',
                        transition: 'background-color 0.15s, border-color 0.15s',
                    }}
                >
                    <Stack spacing={2} alignItems="center">
                        <Box
                            component="img"
                            src={currentSrc}
                            alt="Текущая картинка"
                            onError={(e) => {
                                if (e.currentTarget.src !== placeholderSrc) {
                                    e.currentTarget.src = placeholderSrc;
                                }
                            }}
                            sx={{
                                width: 160,
                                height: 160,
                                objectFit: 'cover',
                                borderRadius: 1,
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: 'background.default',
                            }}
                        />
                        <Typography variant="body2" color="text.secondary" align="center">
                            Перетащите картинку сюда или выберите способ загрузки
                        </Typography>
                        <Stack direction={{xs: 'column', sm: 'row'}} spacing={1} sx={{width: '100%', justifyContent: 'center'}}>
                            <Button
                                variant="contained"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={busy}
                            >
                                Загрузить из файла
                            </Button>
                            <Button
                                variant="contained"
                                onClick={handleUploadLink}
                                disabled={busy}
                            >
                                Загрузить по ссылке
                            </Button>
                        </Stack>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            hidden
                            data-testid="image-file-input"
                            onChange={(event) => {
                                const file = event.target.files?.[0];
                                event.target.value = '';
                                handleFile(file);
                            }}
                        />
                        <TextField
                            fullWidth
                            label="Ссылка на картинку"
                            value={linkUrl}
                            onChange={(e) => setLinkUrl(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleUploadLink();
                                }
                            }}
                            disabled={busy}
                            placeholder="https://…"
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
                <Box sx={{display: 'flex', justifyContent: 'flex-end', mt: 2}}>
                    <Button onClick={resetAndClose} disabled={busy}>Закрыть</Button>
                </Box>
            </Box>
        </Dialog>
    );
};

export default ImageChangeDialog;
