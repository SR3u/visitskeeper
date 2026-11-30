import {vi} from 'vitest';
import {apiFetch, getToken, setToken, clearToken, AUTH_UNAUTHORIZED_EVENT, AUTH_TOKEN_KEY} from './auth';

test('apiFetch adds Authorization Bearer header', async () => {
    setToken('tok123');
    const fetchMock = vi.fn(async () => ({status: 200, ok: true}));
    vi.stubGlobal('fetch', fetchMock);

    await apiFetch('http://x/api', {method: 'GET'});

    expect(fetchMock).toHaveBeenCalledWith('http://x/api', expect.objectContaining({
        headers: expect.objectContaining({Authorization: 'Bearer tok123'}),
    }));
    vi.unstubAllGlobals();
});

test('apiFetch without token sends no Authorization header', async () => {
    clearToken();
    const fetchMock = vi.fn(async () => ({status: 200, ok: true}));
    vi.stubGlobal('fetch', fetchMock);

    await apiFetch('http://x/api');

    const headers = fetchMock.mock.calls[0][1].headers;
    expect(headers.Authorization).toBeUndefined();
    vi.unstubAllGlobals();
});

test('401 clears token and emits unauthorized event', async () => {
    setToken('tok123');
    const fetchMock = vi.fn(async () => ({status: 401, ok: false}));
    vi.stubGlobal('fetch', fetchMock);
    const listener = vi.fn();
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, listener);

    await apiFetch('http://x/api');

    expect(getToken()).toBeNull();
    expect(listener).toHaveBeenCalled();
    expect(window.localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, listener);
    vi.unstubAllGlobals();
});
