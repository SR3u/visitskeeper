import React from 'react';
import {render, screen, fireEvent} from '@testing-library/react';
import {vi} from 'vitest';
import ItemEditorDialog from './ItemEditorDialog';
import {ThemeProvider} from './ThemeContext';

const renderEditor = (props = {}) => render(
    <ThemeProvider>
        <ItemEditorDialog
            open
            kind="person"
            item={null}
            onClose={() => {}}
            onSave={async () => true}
            {...props}
        />
    </ThemeProvider>
);

test('merge button is shown when editing an existing entity', () => {
    renderEditor({item: {id: 'x', _type: 'person', type: 'COMPOSER', shortName: 'a'}, onMerge: () => {}});

    expect(screen.getByRole('button', {name: 'Слияние'})).toBeInTheDocument();
});

test('merge button is hidden for new entities', () => {
    renderEditor({item: null, onMerge: () => {}});

    expect(screen.queryByRole('button', {name: 'Слияние'})).not.toBeInTheDocument();
});

test('merge button is hidden when onMerge is not provided', () => {
    renderEditor({item: {id: 'x', _type: 'person', type: 'COMPOSER', shortName: 'a'}});

    expect(screen.queryByRole('button', {name: 'Слияние'})).not.toBeInTheDocument();
});

test('pressing merge calls onMerge', () => {
    const onMerge = vi.fn();
    renderEditor({item: {id: 'x', _type: 'person', type: 'COMPOSER', shortName: 'a'}, onMerge});

    fireEvent.click(screen.getByRole('button', {name: 'Слияние'}));

    expect(onMerge).toHaveBeenCalledTimes(1);
});
