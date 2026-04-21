import { describe, it, expect } from 'vitest';
import { formatCurrency, parseCurrencyInput } from '@/lib/currency';

describe('formatCurrency', () => {
  it('formats AUD with $ symbol and 2 decimal places', () => {
    expect(formatCurrency(42.5, 'AUD')).toBe('$42.50');
  });

  it('formats whole dollar amounts', () => {
    expect(formatCurrency(100, 'AUD')).toBe('$100.00');
  });

  it('formats USD', () => {
    // en-AU locale formats USD as US$
    const result = formatCurrency(19.99, 'USD');
    expect(result).toContain('19.99');
  });

  it('formats EUR', () => {
    const result = formatCurrency(50.0, 'EUR');
    expect(result).toContain('50.00');
  });

  it('rounds to 2 decimal places', () => {
    expect(formatCurrency(1.005, 'AUD')).toMatch(/1\.(00|01)/); // JS float rounding edge case
  });

  it('formats zero as $0.00', () => {
    expect(formatCurrency(0, 'AUD')).toBe('$0.00');
  });

  it('formats negative amounts', () => {
    const result = formatCurrency(-10.5, 'AUD');
    expect(result).toContain('10.50');
  });
});

describe('parseCurrencyInput', () => {
  it('parses a plain decimal number string', () => {
    expect(parseCurrencyInput('42.50')).toBeCloseTo(42.5);
  });

  it('parses integer string', () => {
    expect(parseCurrencyInput('100')).toBe(100);
  });

  it('strips a leading $ sign', () => {
    expect(parseCurrencyInput('$19.99')).toBeCloseTo(19.99);
  });

  it('strips thousands separator commas', () => {
    expect(parseCurrencyInput('1,234.56')).toBeCloseTo(1234.56);
  });

  it('handles EU-style comma-decimal input (1.234,56)', () => {
    expect(parseCurrencyInput('1.234,56')).toBeCloseTo(1234.56);
  });

  it('returns null for empty string', () => {
    expect(parseCurrencyInput('')).toBeNull();
  });

  it('returns null for whitespace-only string', () => {
    expect(parseCurrencyInput('   ')).toBeNull();
  });

  it('returns null for non-numeric input', () => {
    expect(parseCurrencyInput('abc')).toBeNull();
  });

  it('returns null for NaN result after stripping', () => {
    expect(parseCurrencyInput('$')).toBeNull();
  });

  it('parses zero as 0', () => {
    expect(parseCurrencyInput('0')).toBe(0);
  });

  it('parses "0.00" as 0', () => {
    expect(parseCurrencyInput('0.00')).toBe(0);
  });
});
