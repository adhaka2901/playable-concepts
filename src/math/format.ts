/** Rounds for display, drops trailing zeros, and uses a real minus sign. */
export function formatNumber(value: number, decimals = 2): string {
  const rounded = Number(value.toFixed(decimals));
  const text = String(Math.abs(rounded));
  return rounded < 0 ? `\u2212${text}` : text;
}

/** Puts brackets round negative numbers so "3 × (−2)" reads clearly. */
export function formatFactor(value: number, decimals = 2): string {
  const text = formatNumber(value, decimals);
  return text.startsWith('\u2212') ? `(${text})` : text;
}

/** 0.25 → "25%", 0.0625 → "6.25%", 0.0009765625 → "0.10%". Never shows a tiny amount as zero. */
export function formatPercent(share: number): string {
  const percent = share * 100;
  if (percent === 0) return '0%';
  if (percent < 0.005) return '<0.01%';
  const text = percent.toFixed(2);
  return `${text.endsWith('.00') ? text.slice(0, -3) : text}%`;
}
