/**
 * Currency formatting and input parsing utilities — pure functions, no side effects.
 * Formatting defaults to en-AU locale.
 */

/**
 * Format a numeric amount as a currency string using the system locale (en-AU).
 * Examples: formatCurrency(42.5, 'AUD') → '$42.50'
 */
export function formatCurrency(amount: number, currencyCode: string): string {
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Parse a user-typed currency string into a number.
 * Handles:
 *   - Plain decimals: "42.50"
 *   - Leading $ sign: "$19.99"
 *   - Thousands commas: "1,234.56"
 *   - EU comma-decimal: "1.234,56" (detects comma-as-decimal when a comma follows a dot or
 *     when the string ends with comma + 1-2 digits)
 *
 * Returns null for empty, whitespace-only, or unparseable input.
 */
export function parseCurrencyInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Strip currency symbols and whitespace
  let cleaned = trimmed.replace(/[^\d.,]/g, '');

  if (!cleaned) return null;

  // Detect EU format: digits, then dots as thousands separators, then comma + decimals
  // e.g. "1.234,56" or "1.234,5" or "234,56"
  const euFormat = /^\d{1,3}(\.\d{3})*,\d{1,2}$/.test(cleaned);
  if (euFormat) {
    // Remove dot thousands separators, replace decimal comma with dot
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  } else {
    // Standard format: remove comma thousands separators
    cleaned = cleaned.replace(/,/g, '');
  }

  const parsed = parseFloat(cleaned);
  if (isNaN(parsed)) return null;
  return parsed;
}
