import React, {useEffect, useState} from 'react';
import {Avatar, Divider, IconButton, Menu, MenuItem, Tooltip, Typography} from '@mui/material';
import {UserIcon, PencilIcon, UsersIcon, LogOutIcon, SettingsIcon, ServerCogIcon} from 'lucide-react';
import {useAuth} from './AuthContext';
import UserEditDialog from './UserEditDialog';
import UsersAdminDialog from './UsersAdminDialog';
import SettingsDialog from './SettingsDialog';
import ServerSettingsDialog from './ServerSettingsDialog';
import {personAvatarUrlFix} from './ItemViewUtil';
import {fetchItem} from './util';

function hasText(value) {
    return value != null && String(value).trim() !== '';
}

export function personMenuName(person, fallbackId) {
    if (hasText(person?.fullName)) return String(person.fullName);
    if (hasText(person?.shortName)) return String(person.shortName);
    const id = hasText(person?.id) ? person.id : fallbackId;
    return hasText(id) ? String(id) : '';
}

/**
 * Иконка меню пользователя справа сверху.
 * Все пользователи: редактирование профиля. ADMIN: дополнительно настройки сервера и управление пользователями.
 */
const UserMenu = ({onOpenPerson} = {}) => {
    const {user, isAdmin, canWrite, logout, refresh} = useAuth();
    const [anchorEl, setAnchorEl] = useState(null);
    const [editSelfOpen, setEditSelfOpen] = useState(false);
    const [usersAdminOpen, setUsersAdminOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [serverSettingsOpen, setServerSettingsOpen] = useState(false);
    const [person, setPerson] = useState(null);

    const personId = user?.personId || null;
    const personName = personMenuName(person, personId);
    const canOpenServerSettings = user?.role === 'ADMIN';

    const open = Boolean(anchorEl);

    const handleClose = () => setAnchorEl(null);

    useEffect(() => {
        let cancelled = false;
        setPerson(null);
        if (!personId) return () => {
            cancelled = true;
        };
        fetchItem(personId, 'person')
            .then((fetchedPerson) => {
                if (!cancelled) setPerson(fetchedPerson || null);
            })
            .catch(() => {
                if (!cancelled) setPerson(null);
            });
        return () => {
            cancelled = true;
        };
    }, [personId]);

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
                {user && personId && (
                    <MenuItem onClick={() => {
                        handleClose();
                        onOpenPerson?.(personId);
                    }}>
                        <Avatar
                            src={personAvatarUrlFix(person?.avatarUrl)}
                            alt=""
                            sx={{width: 24, height: 24, mr: 1, flexShrink: 0}}
                        />&nbsp;{personName}
                    </MenuItem>
                )}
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
                {canOpenServerSettings && (
                    <MenuItem onClick={() => {
                        handleClose();
                        setServerSettingsOpen(true);
                    }}>
                        <ServerCogIcon/>&nbsp;Настройки сервера
                    </MenuItem>
                )}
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
                canCreatePerson={canWrite}
                onClose={() => setEditSelfOpen(false)}
                onSaved={async () => {
                    await refresh?.();
                }}
            />
            <UsersAdminDialog open={usersAdminOpen} onClose={() => setUsersAdminOpen(false)}/>
            <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)}/>
            <ServerSettingsDialog
                open={canOpenServerSettings && serverSettingsOpen}
                onClose={() => setServerSettingsOpen(false)}
            />
        </>
    );
};

export default UserMenu;
