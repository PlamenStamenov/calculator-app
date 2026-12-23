import { describe, expect, it } from 'vitest';
import { actionForKey, calculatorReducer, formatNumber, initialState } from './calculator';

// Types a sum as it would be typed on a keyboard, with < for Backspace.
const type = (keys) =>
    [...keys].reduce((state, key) => calculatorReducer(state, actionForKey(key === '<' ? 'Backspace' : key)), initialState);

describe('calculator', () => {
    it.each([
        ['2+3=', '5'],
        ['2+3*4=', '20'], // Works left to right, like a pocket calculator
        ['9/2=', '4.5'],
        ['5-8=', '-3'],
        ['.1+.2=', '0.3'],
        ['8+-3=', '5'], // The second operator replaces the first
        ['1.2.3', '1.23'],
        ['007', '7'],
        ['12<', '1'],
        ['1<', '0'],
    ])('%s gives %s', (keys, expected) => {
        expect(type(keys).display).toBe(expected);
    });

    it('accepts a decimal point or delete right after equals', () => {
        expect(type('2+3=.5').display).toBe('0.5');
        expect(type('2+3=<').display).toBe('0');
    });

    it('explains division by zero, then starts again', () => {
        const failed = type('5/0=');
        expect(failed.error).toBe('Cannot divide by zero');
        expect(calculatorReducer(failed, { type: 'digit', value: '7' })).toMatchObject({ display: '7', error: '' });
    });

    it('limits how many digits can be typed', () => {
        expect(type('1234567890123').display).toBe('123456789012');
    });
});

it('groups thousands but not decimals', () => {
    expect(formatNumber('-1234567.12345')).toBe('-1,234,567.12345');
    expect(formatNumber('0.')).toBe('0.');
});
