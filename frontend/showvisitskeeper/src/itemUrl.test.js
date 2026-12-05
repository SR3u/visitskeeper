import {describe, expect, test} from 'vitest';
import {parseItemUrl, urlForItem, itemHash, baseUrl} from './itemUrl';

describe('itemUrl', () => {
    test('urlForItem builds #/item/<type>/<id>', () => {
        const url = urlForItem({id: 'abc', _type: 'Person'}, 'http://x/');
        expect(url).toBe('http://x/#/item/person/abc');
    });

    test('urlForItem without item returns base', () => {
        expect(urlForItem(null, 'http://x/')).toBe('http://x/');
        expect(urlForItem({}, 'http://x/')).toBe('http://x/');
    });

    test('baseUrl strips hash', () => {
        expect(baseUrl('http://x/#/item/person/abc')).toBe('http://x/');
    });

    test('parseItemUrl reads type+id', () => {
        expect(parseItemUrl('http://x/#/item/visit/123')).toEqual({id: '123', type: 'visit'});
        expect(parseItemUrl('http://x/#item/composition_type/9')).toEqual({id: '9', type: 'composition_type'});
    });

    test('parseItemUrl returns null when no item', () => {
        expect(parseItemUrl('http://x/')).toBeNull();
        expect(parseItemUrl('http://x/#/')).toBeNull();
        expect(parseItemUrl('http://x/#/item')).toBeNull();
        expect(parseItemUrl('http://x/#/item/person')).toBeNull();
    });

    test('itemHash', () => {
        expect(itemHash('person', '1')).toBe('#/item/person/1');
        expect(itemHash(null, null)).toBe('');
    });
});
