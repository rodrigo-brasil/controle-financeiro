// Sums run in cents, so 0.1 + 0.2 is 0.3.
export const sum = (values) => values.reduce((total, value) => total + Math.round(value * 100), 0) / 100;

/** Reads "1.234,56", "1,234.56", "1234.5" or "R$ 12". Returns undefined when it is not an amount. */
export function parseAmount(text) {
  const clean = String(text).replace(/R\$|\s/g, '');
  if (!/^\d[\d.,]*$/.test(clean)) return undefined;
  const last = Math.max(clean.lastIndexOf(','), clean.lastIndexOf('.'));
  const separators = clean.match(/[.,]/g) ?? [];
  const mixed = new Set(separators).size > 1;
  // One kind of separator is the decimal one, unless it repeats or has three digits after it.
  const hasDecimals = last >= 0 && (mixed || (separators.length === 1 && clean.length - last - 1 !== 3));
  const whole = (hasDecimals ? clean.slice(0, last) : clean).replace(/[.,]/g, '');
  const decimals = hasDecimals ? clean.slice(last + 1) : '';
  return Math.round(Number(`${whole}.${decimals || 0}`) * 100) / 100;
}
