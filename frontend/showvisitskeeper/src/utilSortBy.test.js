import {beforeEach, describe, expect, test, vi} from 'vitest';
import {apiFetch} from './auth';
import {fetchSearch, fetchVisits, fetchCompositions, fetchProductions} from './util';
import {formatSortBy, getSortByFor, sectionForTypes, SORT_STORAGE_KEY} from './sortSettings';

vi.mock('./auth', () => ({apiFetch: vi.fn()}));

const emptyResponse = () => Promise.resolve({json: () => Promise.resolve({content: [], pages: {pages: 0, items: 0}})});

describe('передача sortBy в поисковые запросы', () => {
    beforeEach(() => {
        window.localStorage.clear();
        vi.mocked(apiFetch).mockImplementation(emptyResponse);
    });

    test('глобальный поиск использует настройку раздела global', async () => {
        window.localStorage.setItem(SORT_STORAGE_KEY, JSON.stringify({
            global: [{field: 'name', order: 'desc'}],
        }));
        await fetchSearch('тест', 0, 10);
        const url = vi.mocked(apiFetch).mock.calls[0][0];
        expect(url).toContain('sortBy=name%3Adesc');
    });

    test('глобальный поиск передаёт специальное поле default', async () => {
        window.localStorage.setItem(SORT_STORAGE_KEY, JSON.stringify({
            global: [{field: 'default', order: 'desc'}, {field: 'type', order: 'asc'}],
        }));
        await fetchSearch('тест', 0, 10);
        const url = vi.mocked(apiFetch).mock.calls[0][0];
        expect(url).toContain('sortBy=default%3Adesc%2Ctype%3Aasc');
    });

    test('поиск по одному типу использует настройку этого раздела', async () => {
        window.localStorage.setItem(SORT_STORAGE_KEY, JSON.stringify({
            person: [{field: 'shortName', order: 'asc'}],
        }));
        await fetchSearch('тест', 0, 10, ['PERSON']);
        const url = vi.mocked(apiFetch).mock.calls[0][0];
        expect(url).toContain('item_types_order=PERSON');
        expect(url).toContain('sortBy=shortName%3Aasc');
    });

    test('запросы /item/*/search получают sortBy своего раздела', async () => {
        window.localStorage.setItem(SORT_STORAGE_KEY, JSON.stringify({
            visit: [{field: 'date', order: 'desc'}],
            composition: [{field: 'name', order: 'desc'}],
            production: [{field: 'notes', order: 'asc'}],
        }));
        await fetchVisits({venueId: '11111111-1111-1111-1111-111111111111'});
        await fetchCompositions({page: 0, pageSize: 10});
        await fetchProductions({page: 0, pageSize: 10, s: 'Hamlet'});
        const urls = vi.mocked(apiFetch).mock.calls.map(c => c[0]);
        expect(urls[0]).toContain('/item/visit/search?');
        expect(urls[0]).toContain('sortBy=date%3Adesc');
        expect(urls[1]).toContain('/item/composition/search?');
        expect(urls[1]).toContain('sortBy=name%3Adesc');
        expect(urls[2]).toContain('/item/production/search?');
        expect(urls[2]).toContain('sortBy=notes%3Aasc');
    });

    test('без настроек sortBy не добавляется (действует сортировка по умолчанию)', async () => {
        await fetchSearch('тест', 0, 10);
        await fetchVisits({});
        for (const [url] of vi.mocked(apiFetch).mock.calls) {
            expect(url).not.toContain('sortBy=');
        }
    });

    test('вспомогательные функции форматирования', () => {
        expect(formatSortBy([{field: 'type', order: 'asc'}, {field: 'name', order: 'desc'}]))
            .toBe('type:asc,name:desc');
        expect(sectionForTypes(['PERSON'])).toBe('person');
        expect(sectionForTypes(['PERSON', 'VENUE'])).toBe('global');
        expect(sectionForTypes(undefined)).toBe('global');
        expect(getSortByFor('visit')).toBe('');
    });
});
