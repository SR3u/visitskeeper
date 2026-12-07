import React from 'react';
import {render, screen} from '@testing-library/react';
import {expect, test, vi} from 'vitest';
import ItemEditorDialog from './ItemEditorDialog';
import {ThemeProvider} from './ThemeContext';

const renderEditor = (kind, item = null) => render(
    <ThemeProvider>
        <ItemEditorDialog
            open
            kind={kind}
            item={item}
            currentUser={null}
            onClose={() => {}}
            onSave={vi.fn()}
        />
    </ThemeProvider>
);

for (const kind of ['person', 'venue', 'composition_type', 'composition', 'production']) {
    test(`${kind} edit shows picture + change button instead of url field`, () => {
        renderEditor(kind, {id: 'x', _type: kind, avatarUrl: null, composers: [], directors: []});
        expect(screen.queryByLabelText('Ссылка на аватар')).not.toBeInTheDocument();
        expect(screen.getByRole('button', {name: 'Изменить картинку'})).toBeInTheDocument();
        expect(screen.getByRole('img', {name: 'Картинка'})).toBeInTheDocument();
    });
}
