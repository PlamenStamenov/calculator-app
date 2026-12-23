import { useEffect, useReducer, useState } from 'react';
import { actionForKey, calculatorReducer, formatNumber, initialState } from './lib/calculator';

const THEMES = ['light', 'dark', 'neon'];

const digit = (value) => ({ label: value, action: { type: 'digit', value } });
const operator = (value, name) => ({ label: value, name, action: { type: 'operator', value } });

const KEYS = [
    digit('7'),
    digit('8'),
    digit('9'),
    { label: 'Del', name: 'Delete', kind: 'edit', action: { type: 'delete' } },
    digit('4'),
    digit('5'),
    digit('6'),
    operator('+', 'Plus'),
    digit('1'),
    digit('2'),
    digit('3'),
    operator('-', 'Minus'),
    { label: '.', name: 'Decimal point', action: { type: 'decimal' } },
    digit('0'),
    operator('÷', 'Divide'),
    operator('×', 'Multiply'),
    { label: 'Reset', kind: 'edit wide', action: { type: 'reset' } },
    { label: '=', name: 'Equals', kind: 'equals wide', action: { type: 'equals' } },
];

function loadTheme() {
    try {
        const saved = localStorage.getItem('theme');
        if (THEMES.includes(saved)) return saved;
    } catch {
        // Storage can be blocked. Fall back to the system setting.
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
    const [state, dispatch] = useReducer(calculatorReducer, initialState);
    const [theme, setTheme] = useState(loadTheme);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        try {
            localStorage.setItem('theme', theme);
        } catch {
            // The theme still applies until the page closes.
        }
    }, [theme]);

    useEffect(() => {
        const handleKey = (event) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            // Let Enter press a focused button, and let the theme picker use its own keys.
            if (event.target.matches?.('input') || (event.key === 'Enter' && event.target.matches?.('button'))) return;

            const action = actionForKey(event.key);
            if (action) {
                event.preventDefault();
                dispatch(action);
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, []);

    return (
        <main>
            <header>
                <h1>Calculator</h1>
                <fieldset className="themes">
                    <legend>Theme</legend>
                    {THEMES.map((name) => (
                        <label key={name}>
                            <input
                                type="radio"
                                name="theme"
                                checked={theme === name}
                                onChange={() => setTheme(name)}
                            />
                            <span>{name}</span>
                        </label>
                    ))}
                </fieldset>
            </header>

            <div className="screen">
                <p className="pending">
                    {state.operator && `${formatNumber(String(state.stored))} ${state.operator}`}
                </p>
                <output className={state.error || state.display.length > 11 ? 'small' : ''} aria-label="Result">
                    {state.error || formatNumber(state.display)}
                </output>
            </div>

            <div className="keys">
                {KEYS.map(({ label, name, kind = '', action }) => (
                    <button key={label} className={kind} aria-label={name} onClick={() => dispatch(action)}>
                        {label}
                    </button>
                ))}
            </div>
        </main>
    );
}
