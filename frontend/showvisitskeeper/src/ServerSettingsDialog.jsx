import React from 'react';
import {Dialog, DialogContent, DialogTitle, IconButton, Stack} from '@mui/material';
import {XIcon} from 'lucide-react';

/**
 * Окно настроек сервера. Доступно только администраторам.
 */
const ServerSettingsDialog = ({open, onClose}) => {
    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <span>Настройки сервера</span>
                    <IconButton onClick={onClose} aria-label="close"><XIcon/></IconButton>
                </Stack>
            </DialogTitle>
            <DialogContent/>
        </Dialog>
    );
};

export default ServerSettingsDialog;
