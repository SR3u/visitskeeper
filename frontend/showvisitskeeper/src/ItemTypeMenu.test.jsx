import {render, screen, fireEvent} from '@testing-library/react';
import {vi} from 'vitest';
import ItemTypeMenu from './ItemTypeMenu';
import ItemEditorDialog from './ItemEditorDialog';
import {ThemeProvider} from './ThemeContext';

test('opens create menu with entity types and selects type', () => {
    const onSelect = vi.fn();
    render(<ItemTypeMenu onSelect={onSelect}/>);

    fireEvent.click(screen.getByLabelText('create'));

    expect(screen.getByText('Человек')).toBeInTheDocument();
    expect(screen.getByText('Площадка')).toBeInTheDocument();
    expect(screen.getByText('Тип произведения')).toBeInTheDocument();
    expect(screen.getByText('Произведение')).toBeInTheDocument();
    expect(screen.getByText('Постановка')).toBeInTheDocument();
    expect(screen.getByText('Визит')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Визит'));

    expect(onSelect).toHaveBeenCalledWith('visit');
});

test('renders person create form', () => {
    render(
        <ThemeProvider>
            <ItemEditorDialog open={true} kind="person" item={null} onClose={() => {}} onSave={async () => ({})}/>
        </ThemeProvider>
    );

    expect(screen.getByText('Создание человека')).toBeInTheDocument();
    expect(screen.getByText('Сохранить')).toBeInTheDocument();
});
