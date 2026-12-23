import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import App from './App';

const result = () => screen.getByRole('status', { name: 'Result' });

it('works with buttons and the keyboard together', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: '9' }));
    await user.click(screen.getByRole('button', { name: 'Multiply' }));
    await user.click(document.body);
    await user.keyboard('112{Enter}');
    expect(result()).toHaveTextContent('1,008');
});

it('remembers the chosen theme', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(screen.getByRole('radio', { name: 'neon' }));
    unmount();
    render(<App />);
    expect(screen.getByRole('radio', { name: 'neon' })).toBeChecked();
    expect(document.documentElement).toHaveAttribute('data-theme', 'neon');
});
