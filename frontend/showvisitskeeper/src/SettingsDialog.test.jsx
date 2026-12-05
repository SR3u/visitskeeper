import {render, screen, fireEvent} from '@testing-library/react';
import {vi} from 'vitest';
import SettingsDialog from './SettingsDialog';
import {ThemeProvider} from './ThemeContext';

test('settings dialog renders theme select and applies choice', () => {
    render(
        <ThemeProvider>
            <SettingsDialog open={true} onClose={() => {}}/>
        </ThemeProvider>
    );
    expect(screen.getByText('Настройки')).toBeInTheDocument();
    const select = screen.getByLabelText('Тема');
    expect(select).toBeInTheDocument();
    fireEvent.mouseDown(select);
    // open menu
    const dark = screen.getByRole('option', {name: 'Тёмная'});
    fireEvent.click(dark);
    expect(window.localStorage.getItem('theme.mode')).toBe('dark');
});

test('closed settings dialog renders nothing visible', () => {
    render(
        <ThemeProvider>
            <SettingsDialog open={false} onClose={() => {}}/>
        </ThemeProvider>
    );
    expect(screen.queryByText('Настройки')).not.toBeInTheDocument();
});
