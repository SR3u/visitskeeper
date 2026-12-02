import {render, cleanup} from '@testing-library/react';
import {afterEach, describe, expect, test} from 'vitest';
import {productionView} from './ItemViewUtil';

const selectableItem = (id, type, text) => <span key={id}>{text}</span>;

const makeProduction = (overrides = {}) => ({
    id: 'pr1',
    _type: 'production',
    composition: {
        id: 'c1',
        _type: 'composition',
        displayName: 'Симфония',
        avatarUrl: undefined,
        composerIds: [],
        composers: [],
        type: {id: 'ct1', displayName: 'Опера'},
    },
    directors: [],
    ...overrides,
});

function Harness({production}) {
    return productionView(selectableItem, production);
}

function renderProduction(production) {
    const {container} = render(<Harness production={production}/>);
    return container;
}

function images(container) {
    return Array.from(container.querySelectorAll('img'));
}

describe('productionView avatar priority (карточка постановки внутри визита)', () => {
    afterEach(cleanup);

    test('аватар постановки показывается вместо аватара произведения, когда есть оба', () => {
        const production = makeProduction({
            avatarUrl: 'https://example.com/production.png',
            composition: {
                ...makeProduction().composition,
                avatarUrl: 'https://example.com/composition.png',
            },
        });

        const container = renderProduction(production);
        const imgs = images(container);

        expect(imgs).toHaveLength(1);
        expect(imgs[0].getAttribute('src')).toBe('https://example.com/production.png');
    });

    test('аватар произведения показывается, если у постановки нет аватара', () => {
        const production = makeProduction({
            composition: {
                ...makeProduction().composition,
                avatarUrl: 'https://example.com/composition.png',
            },
        });

        const container = renderProduction(production);
        const imgs = images(container);

        expect(imgs).toHaveLength(1);
        expect(imgs[0].getAttribute('src')).toBe('https://example.com/composition.png');
    });

    test('аватар не показывается, если нет ни аватара постановки, ни аватара произведения', () => {
        const production = makeProduction({avatarUrl: undefined});

        const container = renderProduction(production);

        expect(images(container)).toHaveLength(0);
    });
});
