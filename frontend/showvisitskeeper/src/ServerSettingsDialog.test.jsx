import {fireEvent, render, screen} from '@testing-library/react';
import {vi} from 'vitest';
import ServerSettingsDialog from './ServerSettingsDialog';

test('server settings dialog renders title and closes', () => {
    const onClose = vi.fn();
    render(<ServerSettingsDialog open={true} onClose={onClose}/>);

    expect(screen.getByText('Настройки сервера', {selector: 'span'})).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('close'));
    expect(onClose).toHaveBeenCalledTimes(1);
});

test('server settings dialog renders nothing when closed', () => {
    render(<ServerSettingsDialog open={false} onClose={() => {}}/>);

    expect(screen.queryByText('Настройки сервера')).not.toBeInTheDocument();
});
