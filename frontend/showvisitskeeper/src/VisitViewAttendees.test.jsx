import {render, cleanup} from '@testing-library/react';
import {afterEach, describe, expect, test, vi} from 'vitest';
import VisitView from './VisitView';

const makeItem = () => ({
    id: 'vi1',
    _type: 'visit',
    date: '2026-12-01',
    venue: {shortName: 'Зал', displayName: 'Зал'},
    venueId: 'v1',
    productionIds: [],
    productions: [],
    artists: [
        {id: 'a1', displayName: 'Артист', avatarUrl: 'https://example.com/artist.png'},
    ],
    attendees: [
        {id: 'p1', displayName: 'Посетитель', avatarUrl: 'https://example.com/attendee.png'},
        {id: 'p2', displayName: 'Без аватара'},
    ],
});

describe('VisitView attendees avatars', () => {
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    test('attendees are passed avatarUrl and forceAvatar like artists', () => {
        const selectableItem = vi.fn(() => <span/>);
        render(
            <VisitView
                item={makeItem()}
                selectableItem={selectableItem}
                setHeader={() => {}}
            />
        );

        // Исполнитель: avatarUrl + forceAvatar=true
        expect(selectableItem).toHaveBeenCalledWith('a1', 'person', 'Артист', 'https://example.com/artist.png', true);

        // Посетитель с avatarUrl: тот же набор аргументов
        expect(selectableItem).toHaveBeenCalledWith('p1', 'person', 'Посетитель', 'https://example.com/attendee.png', true);

        // Посетитель без avatarUrl: forceAvatar=true, аватар — заглушка
        expect(selectableItem).toHaveBeenCalledWith('p2', 'person', 'Без аватара', undefined, true);
    });
});
