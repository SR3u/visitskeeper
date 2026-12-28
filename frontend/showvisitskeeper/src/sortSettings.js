/** Настройки сортировки объектов для каждого поиска (сохраняются в localStorage). */

export const SORT_STORAGE_KEY = 'sortBy.settings';

/** Специальный критерий глобального поиска: имя/название для обычных сущностей, дата для визитов. */
export const DEFAULT_SORT_FIELD = {
    value: 'default',
    label: 'имя или название / дата для визитов',
};

/** Поля сортировки, совпадающие с параметром sortBy backend API. */
export const SORT_FIELDS = [
    {value: 'name', label: 'Имя или название'},
    {value: 'fullName', label: 'Полное имя или название'},
    {value: 'shortName', label: 'Короткое имя или название'},
    {value: 'date', label: 'Дата'},
    {value: 'type', label: 'Тип'},
    {value: 'ticketPrice', label: 'Цена билета'},
    {value: 'notes', label: 'Заметки'},
    {value: 'createdAt', label: 'Дата создания'},
    {value: 'description', label: 'Описание'},
    {value: 'id', label: 'Идентификатор'},
];

/** Дополнительный пункт доступен только в настройке глобального поиска. */
export const GLOBAL_SORT_FIELDS = [DEFAULT_SORT_FIELD, ...SORT_FIELDS];

export const SORT_ORDERS = [
    {value: 'asc', label: 'По возрастанию'},
    {value: 'desc', label: 'По убыванию'},
];

/** Разделы настройки: по одному на каждый поиск. */
export const SORT_SECTIONS = [
    {key: 'global', label: 'Глобальный поиск', defaultLabel: 'имя или название / дата для визитов'},
    {key: 'person', label: 'Люди', defaultLabel: 'имя или название'},
    {key: 'venue', label: 'Площадки', defaultLabel: 'имя или название'},
    {key: 'composition_type', label: 'Типы произведений', defaultLabel: 'название'},
    {key: 'composition', label: 'Произведения', defaultLabel: 'название'},
    {key: 'production', label: 'Постановки', defaultLabel: 'название'},
    {key: 'visit', label: 'Визиты', defaultLabel: 'дата'},
];

export const fieldLabel = (field) =>
    GLOBAL_SORT_FIELDS.find(f => f.value === field)?.label || field;
export const orderLabel = (order) => SORT_ORDERS.find(o => o.value === order)?.label || 'По возрастанию';

const validField = new Set(GLOBAL_SORT_FIELDS.map(f => f.value));

function normalizeCriteria(criteria) {
    if (!Array.isArray(criteria)) return [];
    return criteria
        .filter(c => c && validField.has(c.field))
        .map(c => ({field: c.field, order: c.order === 'desc' ? 'desc' : 'asc'}));
}

/** Загружает настройки сортировки из localStorage. */
export function loadSortSettings() {
    try {
        const raw = window.localStorage.getItem(SORT_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
        const result = {};
        for (const section of SORT_SECTIONS) {
            result[section.key] = normalizeCriteria(parsed[section.key]);
        }
        return result;
    } catch (e) {
        return {};
    }
}

/** Сохраняет настройки сортировки в localStorage. */
export function saveSortSettings(settings) {
    const result = {};
    for (const section of SORT_SECTIONS) {
        result[section.key] = normalizeCriteria(settings?.[section.key]);
    }
    try {
        window.localStorage.setItem(SORT_STORAGE_KEY, JSON.stringify(result));
    } catch (e) {
        // localStorage недоступен
    }
    return result;
}

/** Формирует значение query-параметра sortBy из списка критериев. */
export function formatSortBy(criteria) {
    return normalizeCriteria(criteria)
        .map(c => `${c.field}:${c.order || 'asc'}`)
        .join(',');
}

/** Возвращает sortBy для раздела настроек или пустую строку (используется сортировка по умолчанию). */
export function getSortByFor(sectionKey) {
    const settings = loadSortSettings();
    return formatSortBy(settings[sectionKey]);
}

/** Определяет раздел настроек по списку типов item_types_order. */
export function sectionForTypes(itemTypesOrder) {
    if (Array.isArray(itemTypesOrder) && itemTypesOrder.length === 1) {
        const type = String(itemTypesOrder[0]).toLowerCase();
        return SORT_SECTIONS.some(s => s.key === type) ? type : 'global';
    }
    return 'global';
}
