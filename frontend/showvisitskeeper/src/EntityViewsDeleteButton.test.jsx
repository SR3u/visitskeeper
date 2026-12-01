import {render, screen, fireEvent, cleanup} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import PersonView from './PersonView';
import VenueView from './VenueView';
import CompositionView from './CompositionView';
import CompositionTypeView from './CompositionTypeView';
import ProductionView from './ProductionView';
import VisitView from './VisitView';

vi.mock('./ItemViewUtil', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        createVisitsDisplay: () => null,
        createCompositionsDisplay: () => null,
        createProductionsDisplay: () => null,
    };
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

const items = {
    person: {id: 'p1', _type: 'person', displayName: 'Иван'},
    venue: {id: 'v1', _type: 'venue', displayName: 'Зал'},
    composition: {
        id: 'c1',
        _type: 'composition',
        displayName: 'Симфония',
        type: {id: 'ct1', displayName: 'Симфония'},
        composerIds: ['p1'],
        composers: [{id: 'p1', displayName: 'Иван'}],
    },
    composition_type: {id: 'ct1', _type: 'composition_type', displayName: 'Опера'},
    production: {
        id: 'pr1',
        _type: 'production',
        composition: {displayName: 'Симфония', type: {id: 'ct1', displayName: 'Опера'}, composers: []},
        directors: [{id: 'p1', displayName: 'Иван'}],
    },
    visit: {
        id: 'vi1',
        _type: 'visit',
        date: '2026-12-01',
        venue: {shortName: 'Зал', displayName: 'Зал'},
        venueId: 'v1',
        productionIds: [],
        productions: [],
        artists: [],
        attendees: [],
    },
};

const views = [
    ['person', PersonView],
    ['venue', VenueView],
    ['composition', CompositionView],
    ['composition_type', CompositionTypeView],
    ['production', ProductionView],
    ['visit', VisitView],
];

describe('delete button in entity views', () => {
    beforeEach(() => {
        setBreakpoint('desktop');
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    test.each(['mobile', 'tablet', 'desktop'])('is shown in %s layout for every entity', (breakpoint) => {
        setBreakpoint(breakpoint);
        const onDelete = vi.fn();

        for (const [kind, View] of views) {
            const {unmount} = render(
                <View
                    item={items[kind]}
                    selectableItem={selectableItem}
                    setHeader={() => {}}
                    onEdit={() => {}}
                    onDelete={onDelete}
                />
            );

            const button = screen.getByLabelText('delete');
            expect(button).toBeInTheDocument();
            fireEvent.click(button);
            expect(onDelete).toHaveBeenCalledWith(items[kind]);
            expect(onDelete).toHaveBeenCalledTimes(1);
            onDelete.mockClear();
            unmount();
        }
    });

    test('is hidden without onDelete handler', () => {
        const {unmount} = render(
            <PersonView item={items.person} selectableItem={selectableItem} setHeader={() => {}} onEdit={() => {}}/>
        );
        expect(screen.queryByLabelText('delete')).not.toBeInTheDocument();
        unmount();
    });
});
