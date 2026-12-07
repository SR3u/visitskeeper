import React from 'react';
import {imageSrc, placeholderImageUrl} from './imageUtils';
import {itemName} from './ItemViewUtil';

/** Отображаемое имя вложенной сущности. */
export function nestedName(value) {
    if (!value) return '';
    return itemName(value) || value?.displayName || value?.fullName || value?.shortName || value?.value || value?.name || '';
}

/** Глубокая копия значения поля (вложенные сущности / массивы вложенных сущностей). */
export function cloneValue(value) {
    if (value == null) return value;
    if (Array.isArray(value)) return value.map(cloneValue);
    if (typeof value === 'object') return {...value};
    return value;
}

export function entityId(value) {
    if (!value) return null;
    const id = value.id ?? value.uuid;
    return id == null ? null : String(id);
}

export function entityIdList(value) {
    if (!Array.isArray(value)) return [];
    return value.map(entityId).filter(Boolean).sort();
}

function numberOrNull(value) {
    if (value === '' || value == null) return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
}

/** Сравнение значений поля; `fieldType` — text|entity|entityList|number. */
export function fieldValuesEqual(a, b, fieldType = 'text') {
    switch (fieldType) {
        case 'entity':
            return entityId(a) === entityId(b);
        case 'entityList': {
            const la = entityIdList(a);
            const lb = entityIdList(b);
            return la.length === lb.length && la.every((v, i) => v === lb[i]);
        }
        case 'number':
            return numberOrNull(a) === numberOrNull(b);
        case 'text':
        default: {
            const sa = a == null ? '' : String(a);
            const sb = b == null ? '' : String(b);
            return sa === sb;
        }
    }
}

export const PERSON_TYPE_LABELS = {
    COMPOSER: 'Композитор',
    CONDUCTOR: 'Дирижёр',
    ACTOR: 'Артист',
    DIRECTOR: 'Режиссёр',
    FAMILY: 'Семья',
    OTHER: 'Компания',
};

export const KIND_TITLES = {
    person: 'человека',
    venue: 'площадки',
    composition_type: 'типа произведения',
    composition: 'произведения',
    production: 'постановки',
    visit: 'визита',
};

/** Поля для сравнения/слияния по типу сущности. */
export const MERGE_FIELDS = {
    person: [
        {key: 'type', label: 'Тип', type: 'text'},
        {key: 'shortName', label: 'Короткое имя', type: 'text'},
        {key: 'fullName', label: 'Полное имя', type: 'text'},
        {key: 'avatarUrl', label: 'Картинка', type: 'image'},
    ],
    venue: [
        {key: 'shortName', label: 'Короткое имя', type: 'text'},
        {key: 'fullName', label: 'Полное имя', type: 'text'},
        {key: 'avatarUrl', label: 'Картинка', type: 'image'},
    ],
    composition_type: [
        {key: 'value', label: 'Значение', type: 'text'},
        {key: 'shortName', label: 'Короткое имя', type: 'text'},
        {key: 'avatarUrl', label: 'Картинка', type: 'image'},
    ],
    composition: [
        {key: 'name', label: 'Название', type: 'text'},
        {key: 'fullName', label: 'Полное название', type: 'text'},
        {key: 'type', label: 'Тип', type: 'entity'},
        {key: 'composers', label: 'Композиторы', type: 'entityList'},
        {key: 'avatarUrl', label: 'Картинка', type: 'image'},
    ],
    production: [
        {key: 'composition', label: 'Произведение', type: 'entity'},
        {key: 'directors', label: 'Режиссёры', type: 'entityList'},
        {key: 'notes', label: 'Заметка', type: 'text'},
        {key: 'avatarUrl', label: 'Картинка', type: 'image'},
    ],
    visit: [
        {key: 'date', label: 'Дата', type: 'text'},
        {key: 'venue', label: 'Площадка', type: 'entity'},
        {key: 'conductor', label: 'Дирижёр', type: 'entity'},
        {key: 'productions', label: 'Произведения', type: 'entityList'},
        {key: 'attendees', label: 'Посетители', type: 'entityList'},
        {key: 'artists', label: 'Артисты', type: 'entityList'},
        {key: 'ticketPrice', label: 'Цена билета', type: 'number'},
        {key: 'notes', label: 'Заметка', type: 'text'},
    ],
};

/** Поля рендеринга значения. */
export function renderMergeValue(value, field, kind) {
    if (field.type === 'image') {
        // картинка или плейсхолдер
        const src = imageSrc(value, kind);
        return React.createElement('img', {
            src,
            alt: '',
            style: {
                width: 96,
                height: 96,
                objectFit: 'cover',
                borderRadius: 4,
                border: '1px solid rgba(127,127,127,0.3)',
                display: 'block',
            },
            onError: (e) => {
                const placeholder = placeholderImageUrl(kind);
                if (e.currentTarget.src !== placeholder) {
                    e.currentTarget.src = placeholder;
                }
            },
        });
    }
    if (value == null || value === '') return '—';
    if (field.type === 'entity') {
        return nestedName(value) || '—';
    }
    if (field.type === 'entityList') {
        const items = (Array.isArray(value) ? value : []).map(nestedName).filter(Boolean);
        return items.length ? items.join(', ') : '—';
    }
    if (field.type === 'number') {
        return String(value);
    }
    if (kind === 'person' && field.key === 'type') {
        return PERSON_TYPE_LABELS[value] || String(value);
    }
    return String(value);
}
