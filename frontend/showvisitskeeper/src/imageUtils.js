import {BASE_URL} from './BackendApiConfig';
import {apiFetch} from './auth';

/** Базовый URL endpoint'а картинок. */
export const IMAGES_URL = (BASE_URL || '') + '/images';

/** Человекочитаемый id локального плейсхолдера (общего). */
export const PLACEHOLDER_IMAGE_ID = 'placeholder';
/** Человекочитаемый id локального плейсхолдера (для людей). */
export const PERSON_PLACEHOLDER_IMAGE_ID = 'placeholder-person';

/** URL плейсхолдера. */
export function placeholderImageUrl(type = 'unknown') {
    const id = type === 'person' ? PERSON_PLACEHOLDER_IMAGE_ID : PLACEHOLDER_IMAGE_ID;
    return IMAGES_URL + '/' + id;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function joinBase(base, path) {
    const b = (base || '').replace(/\/+$/, '');
    const p = String(path || '');
    if (!p.startsWith('/')) return b + '/' + p;
    return b + p;
}

/**
 * Преобразовать значение avatarUrl (локальный /images/{id}, id, внешний url, пусто)
 * в адрес картинки; пустое значение — локальный плейсхолдер.
 */
export function imageSrc(value, type = 'unknown') {
    const placeholder = placeholderImageUrl(type);
    if (value == null) return placeholder;
    const s = String(value).trim();
    if (!s) return placeholder;
    // внешние/абсолютные адреса и data-uri
    if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:') || s.startsWith('blob:')) return s;
    // локальный адрес с бэкенда
    if (s.startsWith('/')) return joinBase(BASE_URL, s);
    // id картинки (UUID или человекочитаемый id плейсхолдера)
    if (UUID_RE.test(s)) return IMAGES_URL + '/' + s;
    if (s === PLACEHOLDER_IMAGE_ID || s === PERSON_PLACEHOLDER_IMAGE_ID) return IMAGES_URL + '/' + s;
    // прочее — относительный адрес
    return s;
}

/**
 * Загрузить картинку из файла. Возвращает {id, path, url}.
 */
export async function uploadImageFile(file) {
    const formData = new FormData();
    formData.append('file', file, file?.name || 'image');
    const res = await apiFetch(IMAGES_URL + '/upload', {
        method: 'POST',
        body: formData,
    });
    if (!res.ok) {
        let message = 'Не удалось загрузить картинку';
        try {
            const body = await res.json();
            message = body?.message || body?.error || message;
        } catch (e) {
        }
        throw new Error(message);
    }
    return res.json();
}

/**
 * Загрузить картинку по ссылке. Возвращает {id, path, url}.
 */
export async function uploadImageUrl(url) {
    const res = await apiFetch(IMAGES_URL + '/upload-url', {
        method: 'POST',
        body: JSON.stringify({url}),
    });
    if (!res.ok) {
        let message = 'Не удалось загрузить картинку по ссылке';
        try {
            const body = await res.json();
            message = body?.message || body?.error || message;
        } catch (e) {
        }
        throw new Error(message);
    }
    return res.json();
}

/** URL (для поля avatarUrl) по ответу загрузки картинки. */
export function uploadedImageUrl(info) {
    if (!info) return null;
    if (info.url) return info.url;
    if (info.id) return '/images/' + info.id;
    return null;
}
