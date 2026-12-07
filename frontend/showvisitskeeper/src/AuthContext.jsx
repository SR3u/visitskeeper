import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {
    AUTH_UNAUTHORIZED_EVENT,
    clearToken,
    fetchMe,
    getToken,
    login as apiLogin,
    logout as apiLogout,
    setToken,
} from './auth';

const AuthContext = createContext(null);

export function AuthProvider({children}) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        const token = getToken();
        if (!token) {
            setLoading(false);
            return;
        }
        fetchMe()
            .then((u) => {
                if (!cancelled) setUser(u);
            })
            .catch(() => {
                clearToken();
                if (!cancelled) setUser(null);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        const onUnauthorized = () => setUser(null);
        window.addEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);
        return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);
    }, []);

    const login = useCallback(async (username, password) => {
        const result = await apiLogin(username, password);
        setToken(result.token);
        setUser(result.user);
        return result.user;
    }, []);

    const logout = useCallback(async () => {
        await apiLogout();
        setUser(null);
    }, []);

    const refresh = useCallback(async () => {
        try {
            const u = await fetchMe();
            setUser(u);
            return u;
        } catch (e) {
            return null;
        }
    }, []);

    const value = useMemo(() => {
        const role = user?.role;
        return {
            user,
            loading,
            login,
            logout,
            refresh,
            isAuthenticated: !!user,
            role,
            isAdmin: role === 'ADMIN',
            canWrite: role === 'WRITE' || role === 'ADMIN',
        };
    }, [user, loading, login, logout, refresh]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return ctx;
}

/**
 * Как `useAuth`, но без ошибки вне `AuthProvider` (возвращает `null`).
 */
export function useOptionalAuth() {
    return useContext(AuthContext);
}
