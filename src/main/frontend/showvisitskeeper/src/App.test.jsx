import {render, screen} from '@testing-library/react';
import App from './App';
import {ThemeProvider} from './ThemeContext';

test('renders the search header', () => {
    render(
        <ThemeProvider>
            <App/>
        </ThemeProvider>
    );
    expect(screen.getByText('Поиск')).toBeInTheDocument();
});
