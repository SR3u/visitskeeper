import React, {useCallback, useState} from 'react';
import {Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography} from '@mui/material';
import GridView from './GridView';
import BackupUploadDialog from './BackupUploadDialog';
import BackupRestoreConfirmDialog from './BackupRestoreConfirmDialog';
import {backupId, backupName, downloadBackup, listBackups, restoreBackup} from './backups';

const columns = [
    {field: 'name', headerName: 'Бэкап', flex: 1, minWidth: 260},
    {field: 'size', headerName: 'Размер, байт', width: 130},
    {field: 'createdAt', headerName: 'Создан', width: 210},
];

function formatSize(value) {
    const n = Number(value);
    if (!isFinite(n)) return '';
    return String(n);
}

function paginate(list, page, pageSize) {
    const safePageSize = pageSize || 10;
    const safePage = page || 0;
    const total = list.length;
    const pages = Math.max(1, Math.ceil(total / safePageSize));
    return {
        content: list.slice(safePage * safePageSize, safePage * safePageSize + safePageSize),
        pages: {pages, items: total, page: safePage},
    };
}

/**
 * GridView с бэкапами.
 *
 * mode="restore": при выборе бэкапа — окно подтверждения восстановления;
 *                 кнопка «Загрузить бэкап»; после загрузки — окно подтверждения восстановления.
 * mode="manage":  кнопки «Скачать бэкап» и «Загрузить бэкап»; после загрузки без восстановления.
 */
const BackupGridDialog = ({open, onClose, mode = 'restore', onRestoreComplete}) => {
    const restoreMode = mode === 'restore';
    const title = restoreMode ? 'Восстановление из бэкапа' : 'Управление бэкапами';

    const [refreshToken, setRefreshToken] = useState(0);
    const [selectedName, setSelectedName] = useState('');
    const [confirmationName, setConfirmationName] = useState(null);
    const [uploadOpen, setUploadOpen] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const refresh = useCallback(() => setRefreshToken((t) => t + 1), []);

    const gridFetchItems = useCallback(async (page, pageSize) => {
        try {
            const list = await listBackups();
            const normalized = (list || []).map((b) => {
                const name = backupName(b);
                return {
                    ...b,
                    id: backupId(b) || name,
                    name,
                    size: b.size ?? b.bytes ?? 0,
                    createdAt: b.createdAt || b.modifiedAt || b.timestamp || '',
                    _type: 'backup',
                    searchResultName: name,
                };
            });
            const paged = paginate(normalized, page, pageSize);
            // понятные подписи размера для отображения
            paged.content = paged.content.map((item) => ({...item, size: formatSize(item.size)}));
            return paged;
        } catch (e) {
            setError(e?.message || 'Не удалось загрузить список бэкапов');
            return {content: [], pages: {pages: 1, items: 0, page: page || 0}};
        }
    }, [refreshToken]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleItemClick = useCallback((id) => {
        if (!id) return;
        const name = String(id);
        setError('');
        if (restoreMode) {
            setConfirmationName(name);
        } else {
            setSelectedName(name);
        }
    }, [restoreMode]);

    const handleDownload = async () => {
        if (!selectedName || busy) return;
        setBusy(true);
        setError('');
        try {
            await downloadBackup(selectedName);
        } catch (e) {
            setError(e?.message || 'Не удалось скачать бэкап');
        } finally {
            setBusy(false);
        }
    };

    const handleRestoreConfirm = async (name) => {
        await restoreBackup(name);
        setError('');
        await onRestoreComplete?.(name);
        setSelectedName('');
        onClose?.();
    };

    const handleUploaded = (backup) => {
        setUploadOpen(false);
        setError('');
        const name = backupName(backup) || backupId(backup);
        refresh();
        if (restoreMode) {
            // по завершении загрузки — окно подтверждения восстановления (как при выборе)
            setConfirmationName(name);
        } else {
            setSelectedName(name);
        }
    };

    return (
        <>
            <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
                <DialogTitle>{title}</DialogTitle>
                <DialogContent>
                    <Box sx={{height: 460, display: 'flex', flexDirection: 'column'}}>
                        {error && (
                            <Typography color="error" variant="body2" role="alert" sx={{mb: 1}}>
                                {error}
                            </Typography>
                        )}
                        <Box sx={{flexGrow: 1, minHeight: 0, overflow: 'auto'}}>
                            <GridView
                                columns={columns}
                                fetchItems={gridFetchItems}
                                fetchItemsState={refreshToken}
                                itemsType="backup"
                                onItemClick={handleItemClick}
                            />
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Stack direction="row" spacing={1} sx={{width: '100%', justifyContent: 'space-between'}}>
                        <Box>
                            {!restoreMode && (
                                <Button
                                    onClick={handleDownload}
                                    disabled={!selectedName || busy}
                                >
                                    Скачать бэкап
                                </Button>
                            )}
                        </Box>
                        <Stack direction="row" spacing={1}>
                            <Button
                                onClick={() => {
                                    setError('');
                                    setUploadOpen(true);
                                }}
                                disabled={busy}
                            >
                                Загрузить бэкап
                            </Button>
                            <Button onClick={onClose} disabled={busy}>Закрыть</Button>
                        </Stack>
                    </Stack>
                </DialogActions>
            </Dialog>

            <BackupUploadDialog
                open={uploadOpen}
                onClose={() => setUploadOpen(false)}
                onUploaded={handleUploaded}
                title="Загрузка бэкапа"
            />

            {restoreMode && (
                <BackupRestoreConfirmDialog
                    open={Boolean(confirmationName)}
                    backupName={confirmationName || ''}
                    onClose={() => setConfirmationName(null)}
                    onConfirm={handleRestoreConfirm}
                />
            )}
        </>
    );
};

export default BackupGridDialog;
