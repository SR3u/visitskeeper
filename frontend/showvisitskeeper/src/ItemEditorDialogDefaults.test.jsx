import {render, screen, waitFor} from '@testing-library/react';
import {afterEach, expect, test, vi} from 'vitest';
import ItemEditorDialog from './ItemEditorDialog';
import {fetchItem} from './util';
import {ThemeProvider} from './ThemeContext';

vi.mock('./util', async (importOriginal) => {
    const actual = await importOriginal();
    return {...actual, fetchItem: vi.fn()};
});

const todayIso = () => {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const renderCreate = (currentUser) => render(
    <ThemeProvider>
        <ItemEditorDialog
            open
            kind="visit"
            item={null}
            currentUser={currentUser}
            onClose={() => {}}
            onSave={vi.fn()}
        />
    </ThemeProvider>
);

afterEach(() => {
    vi.mocked(fetchItem).mockReset();
});

test('create visit defaults date to today', () => {
    renderCreate(undefined);

    expect(screen.getByLabelText(/Дата/)).toHaveValue(todayIso());
});

test('create visit preselects current user person with FAMILY type', async () => {
    vi.mocked(fetchItem).mockResolvedValue({id: 'p1', _type: 'person', type: 'FAMILY', displayName: 'Мама'});

    renderCreate({personId: 'p1'});

    expect(await screen.findByText('Мама')).toBeInTheDocument();
    expect(fetchItem).toHaveBeenCalledWith('p1', 'person');
});

test('create visit preselects current user person with OTHER type', async () => {
    vi.mocked(fetchItem).mockResolvedValue({id: 'p2', _type: 'person', type: 'OTHER', displayName: 'Компания'});

    renderCreate({personId: 'p2'});

    expect(await screen.findByText('Компания')).toBeInTheDocument();
});

test('create visit does not preselect person of other type', async () => {
    vi.mocked(fetchItem).mockResolvedValue({id: 'p3', _type: 'person', type: 'COMPOSER', displayName: 'Бах'});

    renderCreate({personId: 'p3'});

    await waitFor(() => expect(fetchItem).toHaveBeenCalledWith('p3', 'person'));
    expect(screen.queryByText('Бах')).not.toBeInTheDocument();
});

test('create visit without linked person does not fetch a person', async () => {
    renderCreate(undefined);

    await waitFor(() => expect(screen.getByLabelText(/Дата/)).toHaveValue(todayIso()));
    expect(fetchItem).not.toHaveBeenCalled();
});

test('editing visit keeps current values and does not apply defaults', async () => {
    vi.mocked(fetchItem).mockResolvedValue({id: 'p1', _type: 'person', type: 'FAMILY', displayName: 'Мама'});

    render(
        <ThemeProvider>
            <ItemEditorDialog
                open
                kind="visit"
                item={{
                    id: 'v1',
                    _type: 'visit',
                    date: '2020-01-02',
                    attendees: [{id: 'a1', _type: 'person', displayName: 'Гость'}],
                    productions: [],
                    artists: [],
                }}
                currentUser={{personId: 'p1'}}
                onClose={() => {}}
                onSave={vi.fn()}
            />
        </ThemeProvider>
    );

    expect(screen.getByLabelText(/Дата/)).toHaveValue('2020-01-02');
    expect(screen.getByText('Гость')).toBeInTheDocument();
    expect(screen.queryByText('Мама')).not.toBeInTheDocument();
    expect(fetchItem).not.toHaveBeenCalled();
});
