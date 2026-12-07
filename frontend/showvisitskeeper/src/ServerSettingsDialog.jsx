import React, {useEffect, useState} from 'react';
import {Button, Dialog, DialogContent, DialogTitle, IconButton, Stack, Typography} from '@mui/material';
import {XIcon} from 'lucide-react';
import {useAuth} from './AuthContext';
import {createBackup} from './backups';
import BackupGridDialog from './BackupGridDialog';

/**
 * Окно настроек сервера. Доступно только администраторам.
 *
 * Backup and restore (только ADMIN; роль проверяется также на backend):
 * - «Создать бэкап» — запускает создание бэкапа;
 * - «Управление бэкапами» — список бэкапов, скачать/загрузить;
 * - «Восстановить из бэкапа» — выбор бэкапа + подтверждение восстановления, загрузка бэкапа.
 */
const ServerSettingsDialog = ({open, onClose}) => {
    // проверка роли на frontend; backend повторно проверяет ADMIN
    let auth = null;
    try {
        auth = useAuth();
    } catch (e) {
        auth = null;
    }
    const isAdmin = auth?.isAdmin === true || auth?.user?.role === 'ADMIN';

    const [creating, setCreating] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [manageOpen, setManageOpen] = useState(false);
    const [restoreOpen, setRestoreOpen] = useState(false);

    useEffect(() => {
        if (open) {
            setMessage('');
            setError('');
        } else {
            setManageOpen(false);
            setRestoreOpen(false);
        }
    }, [open]);

    const handleCreateBackup = async () => {
        if (!isAdmin || creating) return;
        setCreating(true);
        setMessage('');
        setError('');
        try {
            const backup = await createBackup();
            const name = backup?.name || backup?.id || '';
            setMessage(name ? `Бэкап создан: ${name}` : 'Бэкап создан');
        } catch (e) {
            setError(e?.message || 'Не удалось создать бэкап');
        } finally {
            setCreating(false);
        }
    };

    const handleRestoreComplete = async () => {
        setMessage('Восстановление из бэкапа завершено');
        try {
            await auth?.refresh?.();
        } catch (e) {
        }
    };

    return (
        <>
            <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
                <DialogTitle>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <span>Настройки сервера</span>
                        <IconButton onClick={onClose} aria-label="close"><XIcon/></IconButton>
                    </Stack>
                </DialogTitle>
                <DialogContent>
                    {isAdmin && (
                        <Stack spacing={1.5} sx={{mt: 1}} data-testid="backup-restore-admin">
                            <Typography variant="subtitle1">Backup and restore</Typography>
                            <Stack direction={{xs: 'column', sm: 'row'}} spacing={1}>
                                <Button
                                    variant="contained"
                                    onClick={handleCreateBackup}
                                    disabled={creating}
                                >
                                    Создать бэкап
                                </Button>
                                <Button
                                    variant="outlined"
                                    onClick={() => setManageOpen(true)}
                                >
                                    Управление бэкапами
                                </Button>
                                <Button
                                    variant="outlined"
                                    color="warning"
                                    onClick={() => setRestoreOpen(true)}
                                >
                                    Восстановить из бэкапа
                                </Button>
                            </Stack>
                            {message && (
                                <Typography variant="body2" color="success.main" role="status">
                                    {message}
                                </Typography>
                            )}
                            {error && (
                                <Typography variant="body2" color="error" role="alert">
                                    {error}
                                </Typography>
                            )}
                        </Stack>
                    )}
                </DialogContent>
            </Dialog>

            {isAdmin && (
                <BackupGridDialog
                    mode="manage"
                    open={manageOpen}
                    onClose={() => setManageOpen(false)}
                />
            )}
            {isAdmin && (
                <BackupGridDialog
                    mode="restore"
                    open={restoreOpen}
                    onClose={() => setRestoreOpen(false)}
                    onRestoreComplete={handleRestoreComplete}
                />
            )}
        </>
    );
};

export default ServerSettingsDialog;
