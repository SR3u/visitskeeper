import React from 'react';
import {render, screen, fireEvent, waitFor, within} from '@testing-library/react';
import {vi} from 'vitest';
import ItemMergeDialog from './ItemMergeDialog';
import {deleteCode} from './util';
import {ThemeProvider} from './ThemeContext';

const leftId = '11111111-2222-3333-4444-555566667777';
const rightId = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';

const leftPerson = {
    id: leftId,
    _type: 'person',
    type: 'COMPOSER',
    shortName: 'Иван',
    fullName: 'Иван Иванов',
    avatarUrl: 'http://x',
};
const rightPerson = {
    id: rightId,
    _type: 'person',
    type: 'CONDUCTOR',
    shortName: 'Иван',
    fullName: 'Иван Петров',
    avatarUrl: 'http://x',
};

const renderDialog = (props = {}) => render(
    <ThemeProvider>
        <ItemMergeDialog
            open
            kind="person"
            leftItem={leftPerson}
            rightItem={rightPerson}
            onCancel={() => {}}
            onKeepLeft={async () => {}}
            onKeepRight={async () => {}}
            {...props}
        />
    </ThemeProvider>
);

const typeConfirmationCode = (code) => {
    const input = screen.getByLabelText(`Для подтверждения введите ${code}`);
    fireEvent.change(input, {target: {value: code.toUpperCase()}}); // код не зависит от регистра
};

test('shows fields on both sides and marks differing fields', () => {
    renderDialog();

    expect(screen.getByText('Иван Иванов')).toBeInTheDocument();
    expect(screen.getByText('Иван Петров')).toBeInTheDocument();

    // Общие значения «Иван» совпадают слева и справа
    expect(screen.getAllByText('Иван')).toHaveLength(2);

    const differentFlags = Array.from(document.querySelectorAll('[data-different="true"]'));
    const sameFlags = Array.from(document.querySelectorAll('[data-different="false"]'));
    expect(differentFlags.length).toBeGreaterThan(0);
    expect(sameFlags.length).toBeGreaterThan(0);

    // Отличаются «Тип» и «Полное имя» (2 поля × 2 стороны), совпадают «Короткое имя», «Ссылка на аватар»
    expect(differentFlags).toHaveLength(4);
    expect(sameFlags).toHaveLength(4);
});

test('arrows copy a field value to the other side', () => {
    renderDialog();

    fireEvent.click(screen.getByRole('button', {name: 'Перенести вправо: Полное имя'}));
    expect(screen.getAllByText('Иван Иванов')).toHaveLength(2);
    expect(screen.queryByText('Иван Петров')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: 'Перенести влево: Тип'}));
    expect(screen.getAllByText('Дирижёр')).toHaveLength(2);
});

test('keep left saves left fields after confirmation', async () => {
    const onKeepLeft = vi.fn().mockResolvedValue(undefined);
    renderDialog({onKeepLeft});

    fireEvent.click(screen.getByRole('button', {name: 'Оставить левую'}));

    // Окно подтверждения; удаляется правая; код зависит от id удаляемой
    const code = deleteCode(rightId);
    typeConfirmationCode(code);

    const confirmButtons = screen.getAllByRole('button', {name: 'Оставить левую'});
    fireEvent.click(confirmButtons[confirmButtons.length - 1]);

    await waitFor(() => expect(onKeepLeft).toHaveBeenCalledTimes(1));
    const payload = onKeepLeft.mock.calls[0][0];
    expect(payload.type).toBe('COMPOSER');
    expect(payload.shortName).toBe('Иван');
    expect(payload.fullName).toBe('Иван Иванов');
    expect(payload.avatarUrl).toBe('http://x');
});

test('keep right saves right fields with values transferred from left', async () => {
    const onKeepRight = vi.fn().mockResolvedValue(undefined);
    renderDialog({onKeepRight});

    // переносим «Полное имя» слева→вправо перед сохранением
    fireEvent.click(screen.getByRole('button', {name: 'Перенести вправо: Полное имя'}));

    fireEvent.click(screen.getByRole('button', {name: 'Оставить правую'}));

    const code = deleteCode(leftId); // удаляется левая
    typeConfirmationCode(code);

    const confirmButtons = screen.getAllByRole('button', {name: 'Оставить правую'});
    fireEvent.click(confirmButtons[confirmButtons.length - 1]);

    await waitFor(() => expect(onKeepRight).toHaveBeenCalledTimes(1));
    const payload = onKeepRight.mock.calls[0][0];
    expect(payload.type).toBe('CONDUCTOR');       // от правой
    expect(payload.fullName).toBe('Иван Иванов'); // перенесено слева
});

test('cancel only closes the window', () => {
    const onCancel = vi.fn();
    const onKeepLeft = vi.fn();
    const onKeepRight = vi.fn();
    renderDialog({onCancel, onKeepLeft, onKeepRight});

    fireEvent.click(screen.getByRole('button', {name: 'Отмена'}));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onKeepLeft).not.toHaveBeenCalled();
    expect(onKeepRight).not.toHaveBeenCalled();
});

test('confirmation is shown only after keep; cancel in confirmation returns to merge', async () => {
    renderDialog();

    expect(screen.queryByLabelText(/Для подтверждения введите/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: 'Оставить левую'}));
    expect(screen.getByLabelText(/Для подтверждения введите/)).toBeInTheDocument();

    // «Отмена» в окне подтверждения закрывает только подтверждение
    const confirmation = screen.getByRole('dialog', {name: 'Оставить левую'});
    fireEvent.click(within(confirmation).getByRole('button', {name: 'Отмена'}));
    await waitFor(() => expect(screen.queryByLabelText(/Для подтверждения введите/)).not.toBeInTheDocument());
    expect(screen.getByRole('button', {name: 'Оставить левую'})).toBeInTheDocument();
});
