// История навигации между открытыми сущностями.
//
// В списке хранятся не сами сущности, а записи {id, type}:
// по id + типу (`_type`) сущность можно перезапросить с бэкенда
// GET /item/{type}?id=<uuid>. Список не уникален (дубликаты допускаются)
// и ограничен HISTORY_LIMIT записями; при переполнении новые открытые
// сущности вытесняют самые старые.
//
// state = {entries: Entry[], index: number}
//   entries — записи истории;
//   index   — указатель на текущую сущность; -1 — ничего не открыто;
//             index === entries.length — «хвост»: текущая сущность не в истории
//             (например, пустое состояние после удаления).

export const HISTORY_LIMIT = 256;

export function emptyHistory() {
    return {entries: [], index: -1};
}

export function entriesEqual(a, b) {
    return !!a && !!b && a.id === b.id && a.type === b.type;
}

export function normalizeEntry(id, type) {
    if (id === undefined || id === null || id === '') return null;
    if (type === undefined || type === null || type === '') return null;
    return {id: String(id), type: String(type).toLowerCase()};
}

// Запись истории из сущности. Тип сущности — `_type` (НЕ `item.type`:
// у Person `type` — вид человека, у Composition `type` — тип произведения).
export function entryFromItem(item) {
    if (!item) return null;
    return normalizeEntry(item.id, item._type);
}

function clampIndex(index, length) {
    if (length <= 0) return -1;
    if (index < 0) return 0;
    if (index > length) return length; // «хвост»: текущей нет в истории
    return index;
}

// Открытие сущности (НЕ через кнопки «назад»/«вперёд»):
//  - если текущая позиция внутри истории и открыта именно СЛЕДУЮЩАЯ за ней
//    сущность — просто движение вперёд, список не пересобирается;
//  - иначе весь хвост после текущей удаляется, открытая сущность
//    ставится сразу после текущей;
//  - лимит HISTORY_LIMIT: при переполнении вытесняются самые старые.
export function openEntry(state, entry) {
    if (!entry) return state;
    const entries = state.entries.slice();
    const index = clampIndex(state.index, entries.length);
    const onEntry = index >= 0 && index < entries.length;

    // Открыта именно следующая за текущей сущность.
    if (onEntry && index + 1 < entries.length && entriesEqual(entries[index + 1], entry)) {
        return {entries, index: index + 1};
    }

    const keepCount = onEntry ? index + 1 : entries.length;
    let result = entries.slice(0, keepCount).concat([{id: entry.id, type: entry.type}]);
    let newIndex = result.length - 1;

    const overflow = result.length - HISTORY_LIMIT;
    if (overflow > 0) {
        result = result.slice(overflow);
        newIndex -= overflow;
    }
    return {entries: result, index: newIndex};
}

// Удаление записи по позиции (для отсутствующей сущности).
export function removeAt(state, removeIndex) {
    if (removeIndex < 0 || removeIndex >= state.entries.length) return state;
    const entries = state.entries.slice();
    entries.splice(removeIndex, 1);
    return {entries, index: clampIndex(state.index, entries.length)};
}

// Удаление всех вхождений записи (при удалении сущности / отсутствующей).
export function removeMatching(state, match) {
    if (!match) return state;
    const entries = [];
    let removedBefore = 0;
    let removedAtOrBefore = 0;
    for (let i = 0; i < state.entries.length; i++) {
        if (entriesEqual(state.entries[i], match)) {
            if (i < state.index) removedBefore++;
            if (i <= state.index) removedAtOrBefore++;
        } else {
            entries.push(state.entries[i]);
        }
    }
    const removedCount = state.entries.length - entries.length;
    if (removedCount === 0) return state;
    let index = state.index - removedBefore;
    // если сама текущая запись удалена — остаться на «хвосте»
    if (removedAtOrBefore > removedBefore) index = entries.length;
    return {entries, index: clampIndex(index, entries.length)};
}
