import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import {expect, test, vi} from 'vitest';
import ItemEditorDialog from './ItemEditorDialog';
import {ThemeProvider} from './ThemeContext';

const renderPersonEditor = (item, onSave) => render(
    <ThemeProvider>
        <ItemEditorDialog
            open
            kind="person"
            item={item}
            onClose={() => {}}
            onSave={onSave}
        />
    </ThemeProvider>
);

const openTypeSelect = () => {
    const combobox = screen.getByRole('combobox', {name: 'Тип'});
    fireEvent.mouseDown(combobox);
};

test('person type select offers all types and allows picking another type', async () => {
    const onSave = vi.fn(async () => ({}));
    renderPersonEditor(null, onSave);

    // По умолчанию — композитор.
    expect(screen.getByRole('combobox', {name: 'Тип'})).toHaveTextContent('Композитор');

    openTypeSelect();

    // Все пункты списка кликабельны.
    for (const label of ['Композитор', 'Дирижёр', 'Артист', 'Режиссёр', 'Семья', 'Компания']) {
        expect(screen.getByRole('option', {name: label})).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole('option', {name: 'Дирижёр'}));

    await waitFor(() => expect(screen.getByRole('combobox', {name: 'Тип'})).toHaveTextContent('Дирижёр'));

    fireEvent.change(screen.getByLabelText('Короткое имя'), {target: {value: 'Тест'}});
    fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));

    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({type: 'CONDUCTOR', shortName: 'Тест'}));
});

test('person type select keeps current type when editing', async () => {
    const onSave = vi.fn(async () => ({}));
    renderPersonEditor({id: 'p1', _type: 'person', type: 'DIRECTOR', shortName: 'А', fullName: 'Б'}, onSave);

    expect(screen.getByRole('combobox', {name: 'Тип'})).toHaveTextContent('Режиссёр');

    openTypeSelect();
    fireEvent.click(screen.getByRole('option', {name: 'Семья'}));

    await waitFor(() => expect(screen.getByRole('combobox', {name: 'Тип'})).toHaveTextContent('Семья'));

    fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));

    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({type: 'FAMILY'}));
});

test('person type select defaults to COMPOSER on create', async () => {
    const onSave = vi.fn(async () => ({}));
    renderPersonEditor(null, onSave);

    fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));

    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({type: 'COMPOSER'}));
});
