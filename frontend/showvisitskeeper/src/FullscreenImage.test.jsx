import {render, screen, fireEvent, cleanup, waitFor} from '@testing-library/react';
import {afterEach, describe, expect, test, vi} from 'vitest';
import {Avatar} from '@mui/material';
import FullscreenImage from './FullscreenImage';
import SelectedItemView from './SelectedItemView';

vi.mock('./util', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        fetchItem: vi.fn(() => Promise.resolve(null)),
    };
});

const IMG = 'https://example.com/pic.png';

describe('FullscreenImage', () => {
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    test('renders children unchanged and not clickable when src is empty', () => {
        render(
            <FullscreenImage src={undefined} alt="Картинка">
                <Avatar src="https://example.com/placeholder.png" alt="Картинка"/>
            </FullscreenImage>
        );

        expect(screen.queryByRole('button')).not.toBeInTheDocument();

        fireEvent.click(screen.getByAltText('Картинка'));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    test('opens image fullscreen on click', () => {
        render(
            <FullscreenImage src={IMG} alt="Картинка">
                <Avatar src={IMG} alt="Картинка"/>
            </FullscreenImage>
        );

        fireEvent.click(screen.getByRole('button'));

        const dialog = screen.getByRole('dialog');
        expect(dialog).toBeInTheDocument();
        const fullscreenImg = dialog.querySelector('img');
        expect(fullscreenImg).toHaveAttribute('src', IMG);
    });

    test('opens image fullscreen on Enter key', () => {
        render(
            <FullscreenImage src={IMG} alt="Картинка">
                <Avatar src={IMG} alt="Картинка"/>
            </FullscreenImage>
        );

        fireEvent.keyDown(screen.getByRole('button'), {key: 'Enter'});
        expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    test('closes fullscreen on close button', async () => {
        render(
            <FullscreenImage src={IMG} alt="Картинка">
                <Avatar src={IMG} alt="Картинка"/>
            </FullscreenImage>
        );

        fireEvent.click(screen.getByRole('button'));
        expect(screen.getByRole('dialog')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', {name: 'Закрыть'}));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    test('closes fullscreen on Escape', async () => {
        render(
            <FullscreenImage src={IMG} alt="Картинка">
                <Avatar src={IMG} alt="Картинка"/>
            </FullscreenImage>
        );

        fireEvent.click(screen.getByRole('button'));
        expect(screen.getByRole('dialog')).toBeInTheDocument();

        fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    test('keeps original onClick of wrapped element', () => {
        const onClick = vi.fn();
        render(
            <FullscreenImage src={IMG} alt="Картинка">
                <Avatar src={IMG} alt="Картинка" onClick={onClick}/>
            </FullscreenImage>
        );

        fireEvent.click(screen.getByRole('button'));
        expect(onClick).toHaveBeenCalledTimes(1);
        expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
});

describe('small lists do not open fullscreen', () => {
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    test('attendee/artist/conductor avatars in a visit card are not wrapped', () => {
        const item = {
            id: 'v1',
            _type: 'visit',
            date: '2026-12-01',
            venue: {shortName: 'Зал', displayName: 'Зал'},
            venueId: 'ven1',
            productionIds: [],
            productions: [],
            artists: [{id: 'a1', displayName: 'Артист', avatarUrl: 'https://example.com/artist.png'}],
            attendees: [{id: 'p1', displayName: 'Посетитель', avatarUrl: 'https://example.com/attendee.png'}],
            conductorId: 'c1',
            conductor: {id: 'c1', displayName: 'Дирижёр', avatarUrl: 'https://example.com/conductor.png'},
        };

        const {container} = render(<SelectedItemView initialItem={item} setHeader={() => {}}/>);

        const smallListAvatarImgs = container.querySelectorAll('.MuiButton-root .MuiAvatar-root img');
        expect(smallListAvatarImgs.length).toBeGreaterThan(0);

        for (const img of smallListAvatarImgs) {
            fireEvent.click(img);
        }
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
});
