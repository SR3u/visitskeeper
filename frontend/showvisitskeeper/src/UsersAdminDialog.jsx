import React, {useCallback, useEffect, useState} from 'react';
import {
    Alert,
    Box,
    Button,
    Dialog,
    IconButton,
    Stack,
    Typography,
    List,
    ListItem,
    ListItemText,
} from '@mui/material';
import {XIcon, PencilIcon, TrashIcon, PlusIcon} from 'lucide-react';
import {deleteUser, fetchUsers} from './auth';
import {useAuth} from './AuthContext';
import UserEditDialog from './UserEditDialog';

/**
 * Управление пользователями (только ADMIN): список, создание, редактирование, удаление.
 */
const UsersAdminDialog = ({open, onClose}) => {
    const {user: currentUser, canWrite, refresh} = useAuth();
    const [users, setUsers] = useState([]);
    const [error, setError] = useState(null);
    const [editor, setEditor] = useState(null); // {user: User|null} — null-user = создание
    const [loading, setLoading] = useState(false);

    const reload = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const list = await fetchUsers();
            setUsers(list || []);
        } catch (e) {
            setError(e?.message || 'Ошибка загрузки');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (open) reload();
    }, [open, reload]);

    const handleSaved = async () => {
        await reload();
        await refresh?.();
    };

    const handleDelete = async (u) => {
        if (!window.confirm(`Удалить пользователя «${u.username}»?`)) return;
        setError(null);
        try {
            await deleteUser(u.id);
            await reload();
        } catch (e) {
            setError(e?.message || 'Ошибка удаления');
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <Box sx={{p: 2}}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{mb: 2}}>
                    <Typography variant="h6">Создание и редактирование других пользователей</Typography>
                    <IconButton onClick={onClose} aria-label="close"><XIcon/></IconButton>
                </Stack>
                {error && <Alert severity="error" sx={{mb: 2}}>{error}</Alert>}
                <Stack direction="row" justifyContent="flex-end" sx={{mb: 1}}>
                    <Button startIcon={<PlusIcon/>} variant="contained" onClick={() => setEditor({user: null})}>
                        Создать пользователя
                    </Button>
                </Stack>
                <List sx={{maxHeight: 360, overflow: 'auto'}}>
                    {users.map((u) => (
                        <ListItem
                            key={u.id}
                            secondaryAction={
                                <Stack direction="row" spacing={1}>
                                    <IconButton aria-label="edit" onClick={() => setEditor({user: u})}>
                                        <PencilIcon/>
                                    </IconButton>
                                    {u.id !== currentUser?.id && (
                                        <IconButton aria-label="delete" onClick={() => handleDelete(u)}>
                                            <TrashIcon/>
                                        </IconButton>
                                    )}
                                </Stack>
                            }
                        >
                            <ListItemText
                                primary={u.username}
                                secondary={`${u.role}${u.personId ? ' · PERSON' : ''}`}
                            />
                        </ListItem>
                    ))}
                    {!loading && users.length === 0 && (
                        <ListItem><ListItemText primary="Нет пользователей"/></ListItem>
                    )}
                </List>
            </Box>
            {editor && (
                <UserEditDialog
                    open={true}
                    user={editor.user}
                    isSelf={false}
                    canCreatePerson={canWrite}
                    onClose={() => setEditor(null)}
                    onSaved={handleSaved}
                />
            )}
        </Dialog>
    );
};

export default UsersAdminDialog;
