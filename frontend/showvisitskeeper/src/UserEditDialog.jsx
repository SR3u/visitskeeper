import React, {useEffect, useState} from 'react';
import {
    Alert,
    Box,
    Button,
    Dialog,
    IconButton,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import {XIcon} from 'lucide-react';
import ItemSelect from './ItemSelect';
import {createAndFetchItem, fetchItem} from './util';
import {ROLES, createUser, updateMe, updateUser} from './auth';

/**
 * Форма редактирования пользователя.
 *  - user == null → создание (только ADMIN)
 *  - isSelf → редактирование профиля (логин, пароль, PERSON; роль не меняется)
 *  - иначе → админ-редактирование другого пользователя
 */
const UserEditDialog = ({open, user, isSelf = false, canCreatePerson = false, onCreatePerson = createAndFetchItem, onClose, onSaved}) => {
    const creating = !user;
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [role, setRole] = useState('READ');
    const [personId, setPersonId] = useState(null);
    const [selectedPerson, setSelectedPerson] = useState(null);
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!open) return;
        setUsername(user?.username || '');
        setPassword('');
        setPasswordConfirmation('');
        setRole(user?.role || 'READ');
        setPersonId(user?.personId || null);
        setSelectedPerson(null);
        setError(null);
        let cancelled = false;
        if (user?.personId) {
            fetchItem(user.personId, 'person')
                .then((p) => {
                    if (!cancelled) setSelectedPerson(p);
                })
                .catch(() => {
                });
        }
        return () => {
            cancelled = true;
        };
    }, [open, user]);

    const handlePersonChange = (items) => {
        const person = items[0] || null;
        setSelectedPerson(person);
        setPersonId(person ? person.id : null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError(null);
        // Подтверждение пароля: при создании обязательно; при редактировании —
        // если меняется пароль. Пустые оба поля при редактировании = без изменений.
        const passwordProvided = password.length > 0;
        const confirmationProvided = passwordConfirmation.length > 0;
        if (creating && !passwordProvided) {
            setError('Пароль обязателен');
            return;
        }
        if ((creating || passwordProvided || confirmationProvided) && password !== passwordConfirmation) {
            setError('Пароли не совпадают');
            return;
        }
        setSubmitting(true);
        try {
            let saved;
            if (creating) {
                saved = await createUser({
                    username,
                    password,
                    role,
                    personId: personId || null,
                });
            } else if (isSelf) {
                const changes = {username, personId: personId || null};
                if (password) changes.password = password;
                saved = await updateMe(changes);
            } else {
                const changes = {username, role, personId: personId || null};
                if (password) changes.password = password;
                saved = await updateUser(user.id, changes);
            }
            await onSaved?.(saved);
            onClose?.();
        } catch (e) {
            setError(e?.message || 'Ошибка сохранения');
        } finally {
            setSubmitting(false);
        }
    };

    const title = creating ? 'Создание пользователя' : (isSelf ? 'Редактировать профиль' : 'Редактирование пользователя');

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <Box sx={{p: 2}}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{mb: 2}}>
                    <Typography variant="h6">{title}</Typography>
                    <IconButton onClick={onClose} aria-label="close"><XIcon/></IconButton>
                </Stack>
                <Box component="form" onSubmit={handleSubmit}>
                    <Stack spacing={2}>
                        {error && <Alert severity="error">{error}</Alert>}
                        <TextField
                            label="Логин"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            fullWidth
                        />
                        <TextField
                            label="Пароль"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required={creating}
                            fullWidth
                            helperText={creating ? '' : 'Оставьте пустым, чтобы не менять пароль'}
                        />
                        <TextField
                            label="Подтверждение пароля"
                            type="password"
                            value={passwordConfirmation}
                            onChange={(e) => setPasswordConfirmation(e.target.value)}
                            required={creating}
                            fullWidth
                            helperText={creating ? 'Введите тот же пароль ещё раз' : 'Повторите новый пароль, чтобы изменить его'}
                        />
                        {!isSelf && (
                            <TextField
                                select
                                label="Роль"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                fullWidth
                            >
                                {ROLES.map((r) => (
                                    <MenuItem key={r} value={r}>{r}</MenuItem>
                                ))}
                            </TextField>
                        )}
                        <ItemSelect
                            label="Соответствующий человек (PERSON)"
                            kind="person"
                            selectedItems={selectedPerson ? [selectedPerson] : []}
                            onChange={handlePersonChange}
                            multiple={false}
                            onCreateEntity={canCreatePerson ? onCreatePerson : undefined}
                        />
                        <Box sx={{display: 'flex', gap: 2, justifyContent: 'flex-end'}}>
                            <Button onClick={onClose}>Отмена</Button>
                            <Button variant="contained" type="submit" disabled={submitting}>Сохранить</Button>
                        </Box>
                    </Stack>
                </Box>
            </Box>
        </Dialog>
    );
};

export default UserEditDialog;
