import React from 'react';
import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {beforeEach, expect, test, vi} from 'vitest';
import ImageChangeDialog from './ImageChangeDialog';
import {ThemeProvider} from './ThemeContext';
import {placeholderImageUrl} from './imageUtils';

vi.mock('./imageUtils', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        uploadImageFile: vi.fn(),
        uploadImageUrl: vi.fn(),
    };
});

const imageUtils = await import('./imageUtils');

const renderDialog = (props = {}) => render(
    <ThemeProvider>
        <ImageChangeDialog
            open
            current={null}
            kind="person"
            onClose={() => {}}
            onChange={() => {}}
            {...props}
        />
    </ThemeProvider>
);

beforeEach(() => {
    vi.mocked(imageUtils.uploadImageFile).mockReset();
    vi.mocked(imageUtils.uploadImageUrl).mockReset();
});

test('shows current image or placeholder and two upload buttons', () => {
    renderDialog({current: null});

    const img = screen.getByAltText('Текущая картинка');
    expect(img).toHaveAttribute('src', placeholderImageUrl('person'));
    expect(screen.getByRole('button', {name: 'Загрузить из файла'})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Загрузить по ссылке'})).toBeInTheDocument();
});

test('shows current picture when set', () => {
    renderDialog({current: '/images/11111111-1111-1111-1111-111111111111'});
    const img = screen.getByAltText('Текущая картинка');
    expect(img.getAttribute('src')).toContain('/images/11111111-1111-1111-1111-111111111111');
});

test('upload from file', async () => {
    vi.mocked(imageUtils.uploadImageFile).mockResolvedValue({id: 'i1', url: '/images/i1'});
    const onChange = vi.fn();
    renderDialog({onChange});

    const file = new File(['x'], 'a.png', {type: 'image/png'});
    const input = screen.getByTestId('image-file-input');
    fireEvent.change(input, {target: {files: [file]}});

    await waitFor(() => expect(imageUtils.uploadImageFile).toHaveBeenCalledTimes(1));
    expect(imageUtils.uploadImageFile.mock.calls[0][0]).toBe(file);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith('/images/i1'));
});

test('upload by link', async () => {
    vi.mocked(imageUtils.uploadImageUrl).mockResolvedValue({id: 'i2', url: '/images/i2'});
    const onChange = vi.fn();
    renderDialog({onChange});

    fireEvent.change(screen.getByLabelText('Ссылка на картинку'), {target: {value: 'https://example.com/pic.png'}});
    fireEvent.click(screen.getByRole('button', {name: 'Загрузить по ссылке'}));

    await waitFor(() => expect(imageUtils.uploadImageUrl).toHaveBeenCalledWith('https://example.com/pic.png'));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith('/images/i2'));
});

test('drag and drop file', async () => {
    vi.mocked(imageUtils.uploadImageFile).mockResolvedValue({id: 'i3', url: '/images/i3'});
    const onChange = vi.fn();
    renderDialog({onChange});

    const zone = screen.getByTestId('image-drop-zone');
    const file = new File(['x'], 'b.png', {type: 'image/png'});
    fireEvent.dragOver(zone);
    fireEvent.drop(zone, {dataTransfer: {files: [file], getData: () => ''}});

    await waitFor(() => expect(imageUtils.uploadImageFile).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith('/images/i3'));
});

test('drag and drop link', async () => {
    vi.mocked(imageUtils.uploadImageUrl).mockResolvedValue({id: 'i4', url: '/images/i4'});
    const onChange = vi.fn();
    renderDialog({onChange});

    const zone = screen.getByTestId('image-drop-zone');
    fireEvent.drop(zone, {
        dataTransfer: {
            files: [],
            getData: (type) => (type === 'text/uri-list' ? 'https://example.com/drop.png' : ''),
        },
    });

    await waitFor(() => expect(imageUtils.uploadImageUrl).toHaveBeenCalledWith('https://example.com/drop.png'));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith('/images/i4'));
});
