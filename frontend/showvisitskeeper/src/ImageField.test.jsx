import React from 'react';
import {fireEvent, render, screen} from '@testing-library/react';
import {expect, test, vi} from 'vitest';
import ImageField from './ImageField';
import {ThemeProvider} from './ThemeContext';
import {placeholderImageUrl} from './imageUtils';

vi.mock('./ImageChangeDialog', () => ({
    default: ({open, current, onChange, onClose}) => open ? (
        <div data-testid="image-change-dialog">
            <span data-testid="dialog-current">{current || ''}</span>
            <button onClick={() => onChange('/images/new')}>simulate-change</button>
            <button onClick={onClose}>close</button>
        </div>
    ) : null,
}));

test('renders picture or placeholder instead of url/id; button opens image change dialog', () => {
    const {rerender} = render(
        <ThemeProvider>
            <ImageField kind="person" value={null} onChange={() => {}}/>
        </ThemeProvider>
    );

    let img = screen.getByRole('img', {name: 'Картинка'});
    expect(img).toHaveAttribute('src', placeholderImageUrl('person'));
    expect(screen.queryByDisplayValue(/http/)).not.toBeInTheDocument();
    expect(screen.queryByText(/00000000-0000/)).not.toBeInTheDocument();

    rerender(
        <ThemeProvider>
            <ImageField kind="person" value="/images/11111111-1111-1111-1111-111111111111" onChange={() => {}}/>
        </ThemeProvider>
    );
    img = screen.getByRole('img', {name: 'Картинка'});
    expect(img.getAttribute('src')).toContain('/images/11111111-1111-1111-1111-111111111111');
});

test('button next to picture opens image change dialog; onChange propagated', () => {
    const onChange = vi.fn();
    render(
        <ThemeProvider>
            <ImageField kind="venue" value="/images/old" onChange={onChange}/>
        </ThemeProvider>
    );

    expect(screen.queryByTestId('image-change-dialog')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', {name: 'Изменить картинку'}));
    expect(screen.getByTestId('image-change-dialog')).toBeInTheDocument();
    expect(screen.getByTestId('dialog-current')).toHaveTextContent('/images/old');

    fireEvent.click(screen.getByRole('button', {name: 'simulate-change'}));
    expect(onChange).toHaveBeenCalledWith('/images/new');
});
