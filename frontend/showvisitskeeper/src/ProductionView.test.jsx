import {render, screen, fireEvent, cleanup} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import ProductionView from './ProductionView';

vi.mock('./ItemViewUtil', async (importOriginal) => {
    const actual = await importOriginal();
    return {...actual, createVisitsDisplay: () => null};
});

const setBreakpoint = (kind) => {
    window.matchMedia = (query) => ({
        matches: kind === 'mobile' ? true : kind === 'tablet' ? !query.includes('599') : false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
    });
};

const selectableItem = (id, type, name) => <span key={id}>{name || type}</span>;

const makeItem = () => ({
    id: 'pr1',
    _type: 'production',
    avatarUrl: undefined,
    composition: {
        id: 'c1',
        _type: 'composition',
        displayName: 'Симфония',
        type: {id: 'ct1', displayName: 'Опера'},
        composerIds: [],
        composers: [],
    },
    directors: [],
});

describe('ProductionView — кликабельное название произведения', () => {
    beforeEach(() => setBreakpoint('desktop'));
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    test('название произведения — кнопка, переход к произведению по нажатию', () => {
        const selectItemC = vi.fn();
        render(
            <ProductionView
                item={makeItem()}
                selectItemC={selectItemC}
                selectableItem={selectableItem}
                setHeader={() => {}}
            />
        );

        const title = screen.getByRole('button', {name: 'Симфония'});
        expect(title.tagName).toBe('BUTTON');

        fireEvent.click(title);
        expect(selectItemC).toHaveBeenCalledTimes(1);
        expect(selectItemC).toHaveBeenCalledWith('c1', 'composition');
    });

    test('кнопка названия не перехватывается другими кнопками карточки', () => {
        const selectItemC = vi.fn();
        render(
            <ProductionView
                item={makeItem()}
                selectItemC={selectItemC}
                selectableItem={selectableItem}
                setHeader={() => {}}
                onEdit={() => {}}
            />
        );

        fireEvent.click(screen.getByRole('button', {name: 'Симфония'}));
        expect(selectItemC).toHaveBeenCalledWith('c1', 'composition');
    });
});
