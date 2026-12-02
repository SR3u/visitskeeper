import {render, screen, fireEvent, cleanup, waitFor} from '@testing-library/react';
import {afterEach, describe, expect, test, vi} from 'vitest';
import {Avatar} from '@mui/material';
import FullscreenImage from './FullscreenImage';
import SelectedItemView from './SelectedItemView';
import VisitView from './VisitView';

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

    test('renders zoomable image + always-visible close button', () => {
        render(
            <FullscreenImage src={IMG} alt="Картинка">
                <Avatar src={IMG} alt="Картинка"/>
            </FullscreenImage>
        );

        fireEvent.click(screen.getByRole('button'));
        const dialog = screen.getByRole('dialog');
        // react-zoom-pan-pinch wrapper is rendered around the image
        expect(dialog.querySelector('.react-transform-wrapper')).toBeInTheDocument();
        expect(dialog.querySelector('.react-transform-component')).toBeInTheDocument();
        expect(dialog.querySelector('img')).toHaveAttribute('src', IMG);
        // close button stays visible/available
        expect(screen.getByRole('button', {name: 'Закрыть'})).toBeInTheDocument();
    });

    test('clicking outside the image closes fullscreen', async () => {
        render(
            <FullscreenImage src={IMG} alt="Картинка">
                <Avatar src={IMG} alt="Картинка"/>
            </FullscreenImage>
        );

        fireEvent.click(screen.getByRole('button'));
        const dialog = screen.getByRole('dialog');
        // click on the dark backdrop area (not on the image, not on close button)
        const backdropArea = dialog.firstElementChild;
        fireEvent.click(backdropArea);
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    test('clicking on the image does not close fullscreen', () => {
        render(
            <FullscreenImage src={IMG} alt="Картинка">
                <Avatar src={IMG} alt="Картинка"/>
            </FullscreenImage>
        );

        fireEvent.click(screen.getByRole('button'));
        const img = screen.getByRole('dialog').querySelector('img');
        fireEvent.click(img);
        expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
});

describe('production inside a visit opens fullscreen', () => {
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    test('production avatar inside a visit opens fullscreen and replaces composition avatar', async () => {
        const item = {
            id: 'v1', _type: 'visit', date: '2026-12-01',
            venue: {shortName: 'Зал', displayName: 'Зал'}, venueId: 'ven1',
            productionIds: ['pr1'], artists: [], attendees: [],
            productions: [{
                id: 'pr1', displayName: 'Постановка', avatarUrl: 'https://example.com/prod.png',
                composition: {id: 'c1', displayName: 'Произведение', avatarUrl: 'https://example.com/comp.png', composers: []},
                directors: [],
            }],
        };

        render(<VisitView item={item} selectableItem={() => <span/>} setHeader={() => {}}/>);

        // аватар постановки (production.avatarUrl) показывается вместо аватара произведения
        const prodImg = document.querySelector('img[src="https://example.com/prod.png"]');
        expect(prodImg).toBeInTheDocument();
        // аватар произведения (composition.avatarUrl) не дублируется, когда есть аватар постановки
        expect(document.querySelector('img[src="https://example.com/comp.png"]')).not.toBeInTheDocument();

        fireEvent.click(prodImg);
        expect(screen.getByRole('dialog').querySelector('img')).toHaveAttribute('src', 'https://example.com/prod.png');
        fireEvent.click(screen.getByRole('button', {name: 'Закрыть'}));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    test('composition avatar inside a visit opens fullscreen when production has no avatar', () => {
        const item = {
            id: 'v1', _type: 'visit', date: '2026-12-01',
            venue: {shortName: 'Зал', displayName: 'Зал'}, venueId: 'ven1',
            productionIds: ['pr1'], artists: [], attendees: [],
            productions: [{
                id: 'pr1', displayName: 'Постановка', avatarUrl: undefined,
                composition: {id: 'c1', displayName: 'Произведение', avatarUrl: 'https://example.com/comp.png', composers: []},
                directors: [],
            }],
        };

        render(<VisitView item={item} selectableItem={() => <span/>} setHeader={() => {}}/>);

        // аватар произведения (composition.avatarUrl), когда у постановки нет аватара
        const compImg = document.querySelector('img[src="https://example.com/comp.png"]');
        expect(compImg).toBeInTheDocument();
        fireEvent.click(compImg);
        expect(screen.getByRole('dialog').querySelector('img')).toHaveAttribute('src', 'https://example.com/comp.png');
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
