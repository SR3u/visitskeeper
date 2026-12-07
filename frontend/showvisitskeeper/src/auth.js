import {BASE_URL} from './BackendApiConfig';

export const AUTH_TOKEN_KEY = 'auth.token';
export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized';

export const ROLES = ['READ', 'WRITE', 'ADMIN'];

export function getToken() {
    try {
        return window.localStorage.getItem(AUTH_TOKEN_KEY);
    } catch (e) {
        return null;
    }
}

export function setToken(token) {
    try {
        window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    } catch (e) {
    }
}

export function clearToken() {
    try {
        window.localStorage.removeItem(AUTH_TOKEN_KEY);
    } catch (e) {
    }
}

export function authHeaders() {
    const token = getToken();
    return token ? {'Authorization': 'Bearer ' + token} : {};
}

function emitUnauthorized() {
    try {
        window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
    } catch (e) {
    }
}

/**
 * fetch с заголовком Authorization и обработкой 401.
 */
export async function apiFetch(url, options = {}) {
    const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
    const headers = {
        'Accept': 'application/json',
        // multipart/form-data Content-Type задаёт браузер (с boundary); не переопределять
        ...(isFormData ? {} : {'Content-Type': 'application/json'}),
        ...(options.headers || {}),
        ...authHeaders(),
    };
    const res = await fetch(url, {...options, headers});
    if (res.status === 401) {
        clearToken();
        emitUnauthorized();
    }
    return res;
}

async function json(res) {
    return res.json();
}

export async function login(username, password) {
    const res = await fetch(BASE_URL + '/auth/login', {
        method: 'POST',
        headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
        body: JSON.stringify({username, password}),
    });
    if (!res.ok) {
        throw new Error('Неверный логин или пароль');
    }
    return json(res);
}

export async function logout() {
    try {
        await apiFetch(BASE_URL + '/auth/logout', {method: 'POST'});
    } catch (e) {
    }
    clearToken();
}

export async function fetchMe() {
    const res = await apiFetch(BASE_URL + '/auth/me');
    if (!res.ok) {
        throw new Error('not authenticated');
    }
    return json(res);
}

export async function updateMe(changes) {
    const res = await apiFetch(BASE_URL + '/auth/me', {method: 'PUT', body: JSON.stringify(changes)});
    if (!res.ok) {
        throw new Error('Не удалось сохранить данные');
    }
    return json(res);
}

// ---- управление пользователями (ADMIN) ----

export async function fetchUsers() {
    const res = await apiFetch(BASE_URL + '/auth/users');
    if (!res.ok) {
        throw new Error('Не удалось загрузить пользователей');
    }
    return json(res);
}

export async function createUser(user) {
    const res = await apiFetch(BASE_URL + '/auth/users', {method: 'POST', body: JSON.stringify(user)});
    if (!res.ok) {
        throw new Error(await errorMessage(res, 'Не удалось создать пользователя'));
    }
    return json(res);
}

export async function updateUser(id, changes) {
    const res = await apiFetch(BASE_URL + '/auth/users?id=' + encodeURIComponent(id), {
        method: 'PUT',
        body: JSON.stringify(changes),
    });
    if (!res.ok) {
        throw new Error(await errorMessage(res, 'Не удалось сохранить пользователя'));
    }
    return json(res);
}

export async function deleteUser(id) {
    const res = await apiFetch(BASE_URL + '/auth/users?id=' + encodeURIComponent(id), {method: 'DELETE'});
    if (!res.ok) {
        throw new Error(await errorMessage(res, 'Не удалось удалить пользователя'));
    }
}

async function errorMessage(res, fallback) {
    try {
        const body = await res.json();
        return body?.message || body?.error || fallback;
    } catch (e) {
        return fallback;
    }
}
