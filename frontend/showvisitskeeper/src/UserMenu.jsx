import React, {useState} from 'react';
import {Divider, IconButton, Menu, MenuItem, Tooltip, Typography} from '@mui/material';
import {UserIcon, PencilIcon, UsersIcon, LogOutIcon, SettingsIcon} from 'lucide-react';
import {useAuth} from './AuthContext';
import UserEditDialog from './UserEditDialog';
import UsersAdminDialog from './UsersAdminDialog';
import SettingsDialog from './SettingsDialog';

/**
 * Иконка меню пользователя справа сверху.
 * Все пользователи: редактирование профиля. ADMIN: дополнительно создание/редактирование других пользователей.
 */
const UserMenu = () => {
    const {user, isAdmin, logout, refresh} = useAuth();
    const [anchorEl, setAnchorEl] = useState(null);
    const [editSelfOpen, setEditSelfOpen] = useState(false);
    const [usersAdminOpen, setUsersAdminOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);

    const open = Boolean(anchorEl);

    const handleClose = () => setAnchorEl(null);

    return (
        <>
            <Tooltip title="Пользователь">
                <IconButton
                    color="inherit"
                    aria-label="user menu"
                    onClick={(e) => setAnchorEl(e.currentTarget)}
                >
                    <UserIcon/>
                </IconButton>
            </Tooltip>
            <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
                {user && (
                    <MenuItem disabled sx={{opacity: 1}}>
                        <Typography variant="body2">
                            {user.username} ({user.role})
                        </Typography>
                    </MenuItem>
                )}
                <Divider/>
                <MenuItem onClick={() => {
                    handleClose();
                    setEditSelfOpen(true);
                }}>
                    <PencilIcon/>&nbsp;Редактировать профиль
                </MenuItem>
                <MenuItem onClick={() => {
                    handleClose();
                    setSettingsOpen(true);
                }}>
                    <SettingsIcon/>&nbsp;Настройки
                </MenuItem>
                {isAdmin && (
                    <MenuItem onClick={() => {
                        handleClose();
                        setUsersAdminOpen(true);
                    }}>
                        <UsersIcon/>&nbsp;Создание и редактирование других пользователей
                    </MenuItem>
                )}
                <Divider/>
                <MenuItem onClick={async () => {
                    handleClose();
                    await logout();
                }}>
                    <LogOutIcon/>&nbsp;Выход
                </MenuItem>
            </Menu>
            <UserEditDialog
                open={editSelfOpen}
                user={user}
                isSelf={true}
                onClose={() => setEditSelfOpen(false)}
                onSaved={async () => {
                    await refresh?.();
                }}
            />
            <UsersAdminDialog open={usersAdminOpen} onClose={() => setUsersAdminOpen(false)}/>
            <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)}/>
        </>
    );
};

export default UserMenu;
