import {ITEM_URL, SEARCH_URL} from "./BackendApiConfig";
import {apiFetch} from "./auth";
import {getSortByFor, sectionForTypes} from "./sortSettings";


export function fetchItem(itemId, itemType) {
    var params = new URLSearchParams({
        'id': itemId,
    })
    var type = itemType
    if (!type) {
        type = 'PERSON'
    }
    type = type.toLowerCase()
    var fetchUrl = ITEM_URL + type + '?' + params
    //console.log(fetchUrl)
    return apiFetch(fetchUrl, {method: 'GET'}).then(res => res.json())
}

/**
 * Безопасный запрос сущности для истории навигации.
 * Возвращает сущность или null, если её нет на бэкенде / запрос не удался /
 * ответ не похож на сущность (нет `_type`).
 * entry = {id, type}; запрос: GET /item/{type}?id=<uuid>
 */
export function fetchEntityOrNull(entry) {
    if (!entry || entry.id === undefined || entry.id === null || !entry.type) {
        return Promise.resolve(null)
    }
    var type = String(entry.type).toLowerCase()
    var fetchUrl = ITEM_URL + type + '?' + new URLSearchParams({'id': entry.id})
    return apiFetch(fetchUrl, {method: 'GET'})
        .then(res => {
            if (!res || res.ok === false) return null
            return res.json()
        })
        .then(p => (p && p._type) ? p : null)
        .catch(() => null)
}

const debounce = (func, delay) => {
    let timeoutId
    return (...args) => {
        clearTimeout(timeoutId)
        timeoutId = setTimeout(() => func(...args), delay)
    }
}

export function fetchSearch(term, page, pageSize, itemTypesOrder, excludeId) {
    // if (!term || term.trim().length === 0) {
    //     return new Promise(()=> {
    //         return {
    //             pages: {
    //                 pages: 0,
    //                 items: 0,
    //                 page: page
    //             },
    //             content: []
    //         }
    //     })
    // }

    var params = new URLSearchParams({
        's': term,
        'page': page,
        'pageSize': pageSize,
    })
    if (itemTypesOrder && itemTypesOrder.length) {
        params.set('item_types_order', itemTypesOrder.join(','))
    }
    if (excludeId) {
        params.set('excludeId', excludeId)
    }
    const sortBy = getSortByFor(sectionForTypes(itemTypesOrder))
    if (sortBy) {
        params.set('sortBy', sortBy)
    }
    let fetchUrl = SEARCH_URL + '?' + params
    //console.log(fetchUrl)
    return apiFetch(fetchUrl, {method: 'GET'})
        .then((res) => res.json())

}

export function fetchItemSearch(type, p) {
    var params = new URLSearchParams(p)
    if (!type) {
        type = 'PERSON'
    }
    type = type.toLowerCase()
    const sortBy = getSortByFor(type)
    if (sortBy && !params.has('sortBy')) {
        params.set('sortBy', sortBy)
    }
    var fetchUrl = `${ITEM_URL + type}/search?${params}`
    //console.log(fetchUrl)
    return apiFetch(fetchUrl, {method: 'GET'}).then(res => res.json())
}

export function fetchVisits(p) {
    return fetchItemSearch('visit', p)
}

export function fetchCompositions(p) {
    return fetchItemSearch('composition', p)
}

export function fetchProductions(p) {
    return fetchItemSearch('production', p)
}

export function saveItem(itemType, itemId, item) {
    var fetchUrl = ITEM_URL + itemType.toLowerCase() + (itemId ? '?id=' + itemId : '')
    return apiFetch(fetchUrl, {
        method: itemId ? 'PUT' : 'POST',
        body: JSON.stringify(item),
    }).then(res => res.json())
}

/**
 * Создание новой сущности и загрузка её полных данных.
 * Возвращает null, если сервер не вернул id созданной сущности.
 */
export async function createAndFetchItem(itemType, item) {
    const saved = await saveItem(itemType, null, item);
    const savedId = saved?.id;
    if (!savedId) {
        return null;
    }
    return fetchItem(savedId, saved?._type || itemType);
}

/**
 * Слияние двух сущностей одного типа.
 * `keepId` — сущность, которая остаётся (сохраняются переданные поля),
 * `removeId` — сущность, которая удаляется; все ссылки на неё заменяются на `keepId`.
 * `item` — полный набор изменяемых полей оставшейся сущности (схема `*Write`).
 */
export function mergeItem(itemType, keepId, removeId, item) {
    var fetchUrl = ITEM_URL + itemType.toLowerCase() + '/merge'
        + '?keepId=' + encodeURIComponent(keepId)
        + '&removeId=' + encodeURIComponent(removeId)
    return apiFetch(fetchUrl, {
        method: 'POST',
        body: JSON.stringify(item),
    }).then(async (res) => {
        if (!res.ok) {
            let message = 'Не удалось выполнить слияние'
            try {
                const body = await res.json()
                message = body?.message || body?.error || message
            } catch (e) {
            }
            throw new Error(message)
        }
        return res.json()
    })
}

export function deleteItem(itemType, itemId) {
    var fetchUrl = ITEM_URL + itemType.toLowerCase() + '?id=' + encodeURIComponent(itemId)
    return apiFetch(fetchUrl, {method: 'DELETE'}).then(async (res) => {
        if (!res.ok) {
            let message = 'Не удалось удалить'
            try {
                const body = await res.json()
                message = body?.message || body?.error || message
            } catch (e) {
            }
            throw new Error(message)
        }
    })
}

/**
 * Код подтверждения удаления: последние 6 символов UUID без дефисов.
 */
export function deleteCode(itemId) {
    return String(itemId || '').replace(/-/g, '').slice(-6).toLowerCase()
}

/**
 * Совпадение введённого кода подтверждения без учёта регистра (и лишних пробелов по краям).
 */
export function confirmationCodeMatches(value, code) {
    const normalizedValue = String(value || '').trim().toLowerCase();
    const normalizedCode = String(code || '').trim().toLowerCase();
    return normalizedCode.length > 0 && normalizedValue === normalizedCode;
}

export const ITEM_TYPES = [
    {type: 'person', label: 'Человек'},
    {type: 'venue', label: 'Площадка'},
    {type: 'composition_type', label: 'Тип произведения'},
    {type: 'composition', label: 'Произведение'},
    {type: 'production', label: 'Постановка'},
    {type: 'visit', label: 'Визит'},
];

let TYPE_DICT = {
    person: 'человек',
    composition: 'произведение',
    visit: 'визит',
    venue: 'зал',
    production: 'постановка',
}

let PERSON_TYPE_DICT = {
    composer: 'композитор',
    conductor: 'дирижёр',
    director: 'режиссёр',
    family: 'семья',
    other: 'компания',
    actor: 'артист'
}

function translatedType(item, translationDict) {
    if (!item) {
        return undefined
    }
    if (typeof item === 'string') {
        var translatedType = item
        let newTranslatedType = translationDict[translatedType?.toLowerCase()]
        if (newTranslatedType) {
            translatedType = newTranslatedType
        }
        return translatedType
    }
    var translatedType = item?._type
    if (!translatedType) {
        translatedType = item?.type
    }
    if (translatedType) {
        let newTranslatedType = translationDict[translatedType?.toLowerCase()]
        if (newTranslatedType) {
            translatedType = newTranslatedType
        }
    }
    return translatedType;
}

export function translatedPersonType(item) {
    return translatedType(item, PERSON_TYPE_DICT);
}

export function translatedItemType(item) {
    return translatedType(item, TYPE_DICT);
}

export function translateItemType(item) {
    var translatedType = translatedItemType(item);
    if (translatedType) {
        item.translatedType = translatedType
    }
}