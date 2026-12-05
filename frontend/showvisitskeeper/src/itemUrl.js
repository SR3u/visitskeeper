// Синхронизация адресной строки браузера с текущим открытым элементом.
//
// Формат ссылки на элемент (hash-based, чтобы не требовать SPA-fallback на сервере):
//   <base>#/item/<type>/<id>
//   type = `_type` элемента (в нижнем регистре), id = `id` элемента.
//
// При отсутствии текущего элемента URL не содержит ссылки на элемент (только <base>).

import {normalizeEntry} from './entityHistory';

export const ITEM_URL_PREFIX = '#/item/';

function encode(value) {
    return encodeURIComponent(String(value));
}

// Базовый URL без hash-части.
export function baseUrl(href = (typeof window !== 'undefined' ? window.location.href : '')) {
    return String(href || '').split('#')[0];
}

// Запись истории {id, type} для ссылки; null, если элемента нет.
export function itemEntry(item) {
    if (!item) return null;
    return normalizeEntry(item.id, item._type);
}

// Hash-часть ссылки на элемент ('' если элемента нет).
export function itemHash(type, id) {
    const entry = normalizeEntry(id, type);
    if (!entry) return '';
    return ITEM_URL_PREFIX + encode(entry.type) + '/' + encode(entry.id);
}

// Полный URL текущего элемента (или базовый URL, если элемента нет).
export function urlForItem(item, href = (typeof window !== 'undefined' ? window.location.href : '')) {
    const entry = itemEntry(item);
    const base = baseUrl(href);
    if (!entry) return base;
    return base + ITEM_URL_PREFIX + encode(entry.type) + '/' + encode(entry.id);
}

// Разобрать ссылку на элемент из URL. Возвращает {id, type} или null.
export function parseItemUrl(url = (typeof window !== 'undefined' ? window.location.href : '')) {
    const hash = String(url || '').split('#')[1] || '';
    // поддерживаем '#/item/<type>/<id>' и '#item/<type>/<id>'
    const match = hash.match(/^\/?item\/([^/]+)\/([^/]+)\/?$/);
    if (!match) return null;
    let type;
    let id;
    try {
        type = decodeURIComponent(match[1]);
        id = decodeURIComponent(match[2]);
    } catch (e) {
        return null;
    }
    return normalizeEntry(id, type);
}

function safeReplaceState(state, url) {
    try {
        window.history.replaceState(state ?? null, '', url);
    } catch (e) {
        // history недоступен
    }
}

function safePushState(state, url) {
    try {
        window.history.pushState(state ?? null, '', url);
    } catch (e) {
        // history недоступен
    }
}

function currentState() {
    try {
        return window.history.state;
    } catch (e) {
        return null;
    }
}

// Заменить URL текущей записи истории на ссылку элемента (без добавления записи).
export function replaceItemUrl(item) {
    if (typeof window === 'undefined') return;
    safeReplaceState(currentState(), urlForItem(item));
}

// Добавить новую запись истории со ссылкой на элемент.
export function pushItemUrl(item, pos) {
    if (typeof window === 'undefined') return;
    const state = {...(currentState() || {}), __svkPos: pos};
    safePushState(state, urlForItem(item));
}
