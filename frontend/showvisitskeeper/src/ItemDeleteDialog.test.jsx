import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import {vi} from 'vitest';
import ItemDeleteDialog from './ItemDeleteDialog';
import {deleteCode} from './util';
import {ThemeProvider} from './ThemeContext';

const item = {
    id: '11111111-2222-3333-4444-555566667777',
    _type: 'person',
    displayName: 'Иван',
};

test('deleteCode returns last six characters of uuid without dashes', () => {
    expect(deleteCode(item.id)).toBe('667777');
    expect(deleteCode('aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee')).toBe('eeeeee');
    expect(deleteCode(undefined)).toBe('');
});

test('delete button is enabled only for the correct code', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(
        <ThemeProvider>
            <ItemDeleteDialog open item={item} onClose={() => {}} onConfirm={onConfirm}/>
        </ThemeProvider>
    );

    const input = screen.getByLabelText('Для удаления введите 667777');
    const deleteButton = screen.getByRole('button', {name: 'Удалить'});

    expect(deleteButton).toBeDisabled();

    fireEvent.change(input, {target: {value: '123456'}});
    expect(deleteButton).toBeDisabled();

    fireEvent.change(input, {target: {value: '667777'}});
    expect(deleteButton).toBeEnabled();

    fireEvent.click(deleteButton);
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
});

test('confirmation code matching is case insensitive', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const letterItem = {...item, id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee'}; // код eeeeee
    render(
        <ThemeProvider>
            <ItemDeleteDialog open item={letterItem} onClose={() => {}} onConfirm={onConfirm}/>
        </ThemeProvider>
    );

    const input = screen.getByLabelText('Для удаления введите eeeeee');
    const deleteButton = screen.getByRole('button', {name: 'Удалить'});

    fireEvent.change(input, {target: {value: 'EEEEEE'}});
    expect(deleteButton).toBeEnabled();

    fireEvent.change(input, {target: {value: 'eEeEeE'}});
    expect(deleteButton).toBeEnabled();

    fireEvent.change(input, {target: {value: '  EEEEEE  '}}); // пробелы по краям
    expect(deleteButton).toBeEnabled();
});

test('cancel closes the dialog without deleting', () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(
        <ThemeProvider>
            <ItemDeleteDialog open item={item} onClose={onClose} onConfirm={onConfirm}/>
        </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', {name: 'Отмена'}));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
});
