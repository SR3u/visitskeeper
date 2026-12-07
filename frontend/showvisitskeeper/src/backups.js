import {BASE_URL} from './BackendApiConfig';
import {apiFetch} from './auth';

export const BACKUPS_URL = (BASE_URL || '') + '/admin/backups';

async function errorMessage(res, fallback) {
    try {
        const body = await res.json();
        return body?.message || body?.error || fallback;
    } catch (e) {
        return fallback;
    }
}

export async function createBackup() {
    const res = await apiFetch(BACKUPS_URL, {method: 'POST'});
    if (!res.ok) {
        throw new Error(await errorMessage(res, 'Не удалось создать бэкап'));
    }
    return res.json();
}

export async function listBackups() {
    const res = await apiFetch(BACKUPS_URL, {method: 'GET'});
    if (!res.ok) {
        throw new Error(await errorMessage(res, 'Не удалось загрузить список бэкапов'));
    }
    const body = await res.json();
    if (Array.isArray(body)) return body;
    if (Array.isArray(body?.content)) return body.content; // на случай постраничного ответа
    return [];
}

export async function uploadBackup(file) {
    const formData = new FormData();
    formData.append('file', file, file?.name || 'backup.zip');
    const res = await apiFetch(BACKUPS_URL + '/upload', {
        method: 'POST',
        body: formData,
    });
    if (!res.ok) {
        throw new Error(await errorMessage(res, 'Не удалось загрузить бэкап'));
    }
    return res.json();
}

export async function deleteBackup(name) {
    const res = await apiFetch(BACKUPS_URL + '?name=' + encodeURIComponent(name), {method: 'DELETE'});
    if (!res.ok) {
        throw new Error(await errorMessage(res, 'Не удалось удалить бэкап'));
    }
}

export async function restoreBackup(name) {
    const res = await apiFetch(BACKUPS_URL + '/restore?name=' + encodeURIComponent(name), {method: 'POST'});
    if (!res.ok) {
        throw new Error(await errorMessage(res, 'Не удалось восстановить из бэкапа'));
    }
    return res.json();
}

/**
 * Скачать выбранный бэкап. `name` — имя файла бэкапа.
 */
export async function downloadBackup(name) {
    const res = await apiFetch(BACKUPS_URL + '/download?name=' + encodeURIComponent(name), {method: 'GET'});
    if (!res.ok) {
        throw new Error(await errorMessage(res, 'Не удалось скачать бэкап'));
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name || 'backup.zip';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    return true;
}

export function backupName(backup) {
    if (!backup) return '';
    return backup.name || backup.fileName || backup.id || '';
}

export function backupId(backup) {
    if (!backup) return '';
    return backup.id || backup.name || backup.fileName || '';
}
