import {render, screen, fireEvent, waitFor, within} from '@testing-library/react';
import {beforeEach, describe, expect, test} from 'vitest';
import SettingsDialog from './SettingsDialog';
import {ThemeProvider} from './ThemeContext';
import {SORT_STORAGE_KEY} from './sortSettings';

const renderSettings = () => render(
    <ThemeProvider>
        <SettingsDialog open={true} onClose={() => {}}/>
    </ThemeProvider>
);

/** Ищет контейнер раздела по его заголовку. */
const sectionBox = (label) => {
    const title = screen.getByText(label);
    return title.parentElement;
};

describe('настройка сортировки объектов', () => {
    beforeEach(() => {
        window.localStorage.clear();
    });

    test('кнопка в настройках открывает окно сортировки со всеми разделами', () => {
        renderSettings();
        fireEvent.click(screen.getByRole('button', {name: 'Сортировка объектов'}));
        expect(screen.getByText('Настройка сортировки объектов')).toBeInTheDocument();
        for (const label of ['Глобальный поиск', 'Люди', 'Площадки', 'Типы произведений',
            'Произведения', 'Постановки', 'Визиты']) {
            expect(screen.getByText(label)).toBeInTheDocument();
        }
    });

    test('кнопка + добавляет поле и порядок через два выпадающих списка и сохраняет настройку', async () => {
        renderSettings();
        fireEvent.click(screen.getByRole('button', {name: 'Сортировка объектов'}));
        const visits = sectionBox('Визиты');
        fireEvent.click(within(visits).getByRole('button', {name: 'Добавить сортировку: Визиты'}));

        expect(screen.getByText('Добавить поле сортировки')).toBeInTheDocument();
        fireEvent.mouseDown(screen.getByLabelText('Поле'));
        fireEvent.click(screen.getByRole('option', {name: 'Дата'}));
        fireEvent.mouseDown(screen.getByLabelText('Порядок'));
        fireEvent.click(screen.getByRole('option', {name: 'По убыванию'}));
        fireEvent.click(screen.getByRole('button', {name: 'Добавить'}));

        const visitsAfter = sectionBox('Визиты');
        expect(within(visitsAfter).getByText('Дата ↓')).toBeInTheDocument();
        expect(JSON.parse(window.localStorage.getItem(SORT_STORAGE_KEY)).visit)
            .toEqual([{field: 'date', order: 'desc'}]);

        // Удаление критерия по крестику (после завершения анимации закрытия окна выбора)
        await waitFor(() => {
            fireEvent.click(within(visitsAfter).getByRole('button', {name: 'Удалить Дата'}));
        });
        expect(within(sectionBox('Визиты')).queryByText('Дата ↓')).not.toBeInTheDocument();
        expect(JSON.parse(window.localStorage.getItem(SORT_STORAGE_KEY)).visit).toEqual([]);
    });

    test('несколько критериев сохраняются в порядке добавления', async () => {
        renderSettings();
        fireEvent.click(screen.getByRole('button', {name: 'Сортировка объектов'}));

        await waitFor(() => {
            fireEvent.click(within(sectionBox('Люди')).getByRole('button', {name: 'Добавить сортировку: Люди'}));
        });
        fireEvent.mouseDown(screen.getByLabelText('Поле'));
        fireEvent.click(screen.getByRole('option', {name: 'Тип'}));
        fireEvent.click(screen.getByRole('button', {name: 'Добавить'}));

        await waitFor(() => {
            fireEvent.click(within(sectionBox('Люди')).getByRole('button', {name: 'Добавить сортировку: Люди'}));
        });
        fireEvent.mouseDown(screen.getByLabelText('Поле'));
        fireEvent.click(screen.getByRole('option', {name: 'Имя или название'}));
        fireEvent.click(screen.getByRole('button', {name: 'Добавить'}));

        expect(JSON.parse(window.localStorage.getItem(SORT_STORAGE_KEY)).person).toEqual([
            {field: 'type', order: 'asc'},
            {field: 'name', order: 'asc'},
        ]);
    });
});
