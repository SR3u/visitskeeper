import {describe, expect, test} from 'vitest';
import {
    emptyHistory,
    entriesEqual,
    entryFromItem,
    HISTORY_LIMIT,
    normalizeEntry,
    openEntry,
    removeAt,
    removeMatching,
} from './entityHistory';

const A = {id: 'a', type: 'person'};
const B = {id: 'b', type: 'visit'};
const C = {id: 'c', type: 'person'};

describe('normalizeEntry / entryFromItem', () => {
    test('lowercases type, stringifies id', () => {
        expect(normalizeEntry(5, 'PERSON')).toEqual({id: '5', type: 'person'});
    });

    test('null when id or type missing', () => {
        expect(normalizeEntry('', 'person')).toBeNull();
        expect(normalizeEntry('a', '')).toBeNull();
        expect(normalizeEntry(null, 'person')).toBeNull();
        expect(normalizeEntry('a', null)).toBeNull();
    });

    test('entryFromItem uses id + _type, not item.type', () => {
        expect(entryFromItem({id: 'x', _type: 'person', type: 'COMPOSER'})).toEqual({id: 'x', type: 'person'});
        expect(entryFromItem({id: 'x', _type: 'composition', type: {id: 'ct'}})).toEqual({id: 'x', type: 'composition'});
        expect(entryFromItem(null)).toBeNull();
        expect(entryFromItem({_type: 'person'})).toBeNull();
    });
});

describe('openEntry', () => {
    test('first entity', () => {
        const s = openEntry(emptyHistory(), A);
        expect(s.entries).toEqual([A]);
        expect(s.index).toBe(0);
    });

    test('appends opened entities; duplicates allowed (not unique)', () => {
        let s = emptyHistory();
        s = openEntry(s, A);
        s = openEntry(s, B);
        s = openEntry(s, A);
        s = openEntry(s, A);
        expect(s.entries).toEqual([A, B, A, A]);
        expect(s.index).toBe(3);
    });

    test('truncates tail and places opened right after current when not next', () => {
        let s = emptyHistory();
        s = openEntry(s, A);
        s = openEntry(s, B);
        s = openEntry(s, C);
        // шаг назад к A (index 0)
        s = {...s, index: 0};
        // открыть не следующую за A (A->B было; открываем C)
        s = openEntry(s, C);
        expect(s.entries).toEqual([A, C]);
        expect(s.index).toBe(1);
    });

    test('opening next-after-current moves forward without rebuilding', () => {
        let s = emptyHistory();
        s = openEntry(s, A);
        s = openEntry(s, B);
        s = openEntry(s, C);
        s = {...s, index: 0}; // на A, хвост B,C
        s = openEntry(s, B); // открыта именно следующая за A
        expect(s.entries).toEqual([A, B, C]);
        expect(s.index).toBe(1);
    });

    test('append after going back truncates forward tail', () => {
        let s = emptyHistory();
        s = openEntry(s, A);
        s = openEntry(s, B);
        s = openEntry(s, C);
        s = {...s, index: 1}; // на B
        s = openEntry(s, {id: 'x', type: 'person'});
        expect(s.entries).toEqual([A, B, {id: 'x', type: 'person'}]);
        expect(s.index).toBe(2);
    });

    test('null entry ignored', () => {
        const s = openEntry(openEntry(emptyHistory(), A), null);
        expect(s.entries).toEqual([A]);
    });
});

describe('HISTORY_LIMIT', () => {
    test('max 256 not-unique; newest evict oldest', () => {
        let s = emptyHistory();
        // открыть 300 сущностей (с дубликатами)
        for (let i = 0; i < 300; i++) {
            s = openEntry(s, {id: 'id-' + (i % 7), type: 'person'});
        }
        expect(s.entries.length).toBe(HISTORY_LIMIT);
        expect(s.entries.length).toBe(256);
        expect(s.index).toBe(255);
        // самые старые вытеснены; последняя — самая свежая
        expect(s.entries[s.entries.length - 1]).toEqual({id: 'id-' + (299 % 7), type: 'person'});
    });

    test('non-unique duplicates count toward limit', () => {
        let s = emptyHistory();
        for (let i = 0; i < 300; i++) {
            s = openEntry(s, A); // одна и та же сущность
        }
        expect(s.entries.length).toBe(256);
        expect(s.entries.every(e => entriesEqual(e, A))).toBe(true);
    });
});

describe('removeAt / removeMatching', () => {
    test('removeAt removes by position', () => {
        let s = emptyHistory();
        s = openEntry(s, A);
        s = openEntry(s, B);
        s = openEntry(s, C);
        const r = removeAt(s, 1);
        expect(r.entries).toEqual([A, C]);
    });

    test('removeMatching removes all occurrences', () => {
        let s = emptyHistory();
        s = openEntry(s, A);
        s = openEntry(s, B);
        s = openEntry(s, A);
        s = openEntry(s, C);
        const r = removeMatching(s, A);
        expect(r.entries).toEqual([B, C]);
        expect(r.entries.some(e => entriesEqual(e, A))).toBe(false);
    });

    test('removeMatching no match returns same', () => {
        let s = openEntry(emptyHistory(), A);
        expect(removeMatching(s, B)).toBe(s);
    });

    test('removeMatching to empty', () => {
        let s = openEntry(emptyHistory(), A);
        const r = removeMatching(s, A);
        expect(r.entries).toEqual([]);
    });
});
