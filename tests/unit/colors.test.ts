import { dark, light, type Palette } from '@/theme/colors';

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const textColors: (keyof Palette)[] = ['ink', 'muted', 'forward', 'correction', 'good'];

describe.each([['light', light], ['dark', dark]])('%s mode text', (_name, palette) => {
  it.each(textColors)('%s is readable on both backgrounds (4.5:1)', (color) => {
    expect(contrast(palette[color], palette.ground)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(palette[color], palette.surface)).toBeGreaterThanOrEqual(4.5);
  });
  it('button text is readable', () => {
    expect(contrast(palette.onSun, palette.sun)).toBeGreaterThanOrEqual(4.5);
  });
});
