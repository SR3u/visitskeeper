import React, {useState} from 'react';
import {Box, Button, Card, CardContent, Container, TextField, Typography, Alert} from '@mui/material';
import {useAuth} from './AuthContext';

const LoginView = () => {
    const {login} = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setError(null);
        try {
            await login(username, password);
        } catch (e) {
            setError(e?.message || 'Неверный логин или пароль');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Container maxWidth="xs" sx={{mt: 8}}>
            <Card>
                <CardContent>
                    <Box component="form" onSubmit={handleSubmit} sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
                        <Typography variant="h5" component="h1" sx={{textAlign: 'center'}}>
                            Вход
                        </Typography>
                        {error && <Alert severity="error">{error}</Alert>}
                        <TextField
                            label="Логин"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            autoFocus
                            fullWidth
                            required
                            inputProps={{'aria-label': 'Логин'}}
                        />
                        <TextField
                            label="Пароль"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            fullWidth
                            required
                            inputProps={{'aria-label': 'Пароль'}}
                        />
                        <Button type="submit" variant="contained" disabled={submitting}>
                            Войти
                        </Button>
                    </Box>
                </CardContent>
            </Card>
        </Container>
    );
};

export default LoginView;
