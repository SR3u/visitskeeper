import {render, screen} from '@testing-library/react';
import App from './App';
import {ThemeProvider} from './ThemeContext';

test('renders login screen when not authenticated', () => {
    render(
        <ThemeProvider>
            <App/>
        </ThemeProvider>
    );
    expect(screen.getByText('Войти')).toBeInTheDocument();
});
