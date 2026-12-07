import {fireEvent, render, screen} from '@testing-library/react';
import {expect, test, vi} from 'vitest';
import ItemEditorDialog from './ItemEditorDialog';
import {ThemeProvider} from './ThemeContext';
import {
    removeWhitespacesAndPunctuation,
    shortNameFromFullName,
    toLower,
} from './itemForm';

function renderPerson(item = null) {
    render(
        <ThemeProvider>
            <ItemEditorDialog
                open
                kind="person"
                item={item}
                onClose={() => {}}
                onSave={vi.fn()}
            />
        </ThemeProvider>
    );

    return {
        shortName: screen.getByLabelText('Короткое имя'),
        fullName: screen.getByLabelText('Полное имя'),
    };
}

test('lowercases and removes whitespace and punctuation', () => {
    expect(toLower('  Иван ИВАНОВ! ')).toBe('  иван иванов! ');
    expect(removeWhitespacesAndPunctuation('  John   D. Smith, Jr.!  ')).toBe('JohnDSmithJr');
    expect(shortNameFromFullName('  John   D. Smith, Jr.!  ')).toBe('johndsmithjr');
    expect(shortNameFromFullName('«Иван Иванов» — Актёр!')).toBe('иванивановактёр');
});

test('create person fills empty short name when full name loses focus', () => {
    const {shortName, fullName} = renderPerson();

    fireEvent.change(fullName, {target: {value: '  John   D. Smith, Jr.!  '}});
    fireEvent.blur(fullName);

    expect(shortName).toHaveValue('johndsmithjr');
});

test('edit person fills empty short name loaded from backend', () => {
    const {shortName, fullName} = renderPerson({
        id: 'p1',
        _type: 'person',
        type: 'COMPOSER',
        shortName: '',
        fullName: 'Иван Иванов',
    });

    fireEvent.blur(fullName);

    expect(shortName).toHaveValue('иваниванов');
});

test('does not overwrite short name set by user', () => {
    const {shortName, fullName} = renderPerson();

    fireEvent.change(shortName, {target: {value: 'CustomShortName'}});
    fireEvent.change(fullName, {target: {value: 'John Smith'}});
    fireEvent.blur(fullName);

    expect(shortName).toHaveValue('CustomShortName');
});

test('does not overwrite nonempty short name loaded from backend', () => {
    const {shortName, fullName} = renderPerson({
        id: 'p1',
        _type: 'person',
        type: 'COMPOSER',
        shortName: 'existing',
        fullName: 'John Smith',
    });

    fireEvent.change(fullName, {target: {value: 'John R. Smith'}});
    fireEvent.blur(fullName);

    expect(shortName).toHaveValue('existing');
});
