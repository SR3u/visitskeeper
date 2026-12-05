import React from 'react';
import {
    Box,
    Dialog,
    DialogContent,
    DialogTitle,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    Typography,
} from '@mui/material';
import {XIcon} from 'lucide-react';
import {useThemeMode} from './ThemeContext';

/**
 * Окно настроек. Открывается из меню управления профилем.
 * Содержит настройку темы (светлая / тёмная / системная).
 */
const SettingsDialog = ({open, onClose}) => {
    const {settingValue, setThemeMode} = useThemeMode();

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <span>Настройки</span>
                    <IconButton onClick={onClose} aria-label="close"><XIcon/></IconButton>
                </Stack>
            </DialogTitle>
            <DialogContent>
                <Box sx={{mt: 1}}>
                    <FormControl fullWidth>
                        <InputLabel id="settings-theme-label">Тема</InputLabel>
                        <Select
                            labelId="settings-theme-label"
                            id="settings-theme"
                            label="Тема"
                            value={settingValue}
                            onChange={(e) => setThemeMode(e.target.value)}
                        >
                            <MenuItem value="light">Светлая</MenuItem>
                            <MenuItem value="dark">Тёмная</MenuItem>
                            <MenuItem value="auto">Системная</MenuItem>
                        </Select>
                    </FormControl>
                    <Typography variant="caption" color="text.secondary" sx={{mt: 1, display: 'block'}}>
                        Системная — следовать предпочтениям устройства. Выбор сохраняется.
                    </Typography>
                </Box>
            </DialogContent>
        </Dialog>
    );
};

export default SettingsDialog;
