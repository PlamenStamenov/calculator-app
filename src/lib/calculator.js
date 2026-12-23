export const MAX_DIGITS = 12;

export const initialState = {
    display: '0',
    stored: null, // The number waiting on the left of the operator
    operator: null,
    startNew: true, // Whether the next digit replaces the display
    error: '',
};

const OPERATIONS = {
    '+': (a, b) => a + b,
    '-': (a, b) => a - b,
    '×': (a, b) => a * b,
    '÷': (a, b) => a / b,
};

// Rounding to 12 digits hides binary fractions, such as 0.1 + 0.2 = 0.30000000000000004.
const tidy = (number) => String(Number(number.toPrecision(MAX_DIGITS)));

function compute({ stored, operator, display }) {
    const right = Number(display);
    if (operator === '÷' && right === 0) return { error: 'Cannot divide by zero' };
    const result = OPERATIONS[operator](stored, right);
    return Number.isFinite(result) ? { result: tidy(result) } : { error: 'Number too large' };
}

export function calculatorReducer(state, action) {
    // After an error, any key starts again.
    if (state.error) state = initialState;

    switch (action.type) {
        case 'digit': {
            if (state.startNew) return { ...state, display: action.value, startNew: false };
            if (state.display === '0') return { ...state, display: action.value };
            if (state.display.replace(/\D/g, '').length >= MAX_DIGITS) return state;
            return { ...state, display: state.display + action.value };
        }
        case 'decimal':
            if (state.startNew) return { ...state, display: '0.', startNew: false };
            return state.display.includes('.') ? state : { ...state, display: `${state.display}.` };

        case 'operator': {
            // 2 + 3 + works out 5 first. Pressing two operators in a row keeps the last.
            if (state.operator && !state.startNew) {
                const { result, error } = compute(state);
                if (error) return { ...initialState, error };
                return { ...state, display: result, stored: Number(result), operator: action.value, startNew: true };
            }
            return { ...state, stored: Number(state.display), operator: action.value, startNew: true };
        }
        case 'equals': {
            if (!state.operator) return state;
            const { result, error } = compute(state);
            return error ? { ...initialState, error } : { ...initialState, display: result };
        }
        case 'delete': {
            if (state.startNew) return { ...state, display: '0' };
            const display = state.display.slice(0, -1);
            return { ...state, display: display === '' ? '0' : display };
        }
        case 'reset':
            return initialState;
        default:
            throw new Error(`Unknown action: ${action.type}`);
    }
}

export function formatNumber(text) {
    if (text.includes('e')) return text;
    const [whole, fraction] = text.split('.');
    const grouped = whole.replace(/\B(?=(\d{3})+$)/g, ',');
    return fraction === undefined ? grouped : `${grouped}.${fraction}`;
}

const OPERATOR_KEYS = { '+': '+', '-': '-', '*': '×', x: '×', '/': '÷' };

export function actionForKey(key) {
    if (/^\d$/.test(key)) return { type: 'digit', value: key };
    if (OPERATOR_KEYS[key]) return { type: 'operator', value: OPERATOR_KEYS[key] };
    if (key === '.' || key === ',') return { type: 'decimal' };
    if (key === '=' || key === 'Enter') return { type: 'equals' };
    if (key === 'Backspace') return { type: 'delete' };
    if (key === 'Escape') return { type: 'reset' };
    return null;
}
