import { useColorScheme } from 'react-native';

import { dark, light, type Palette } from './colors';

export type { Palette } from './colors';

export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

export const fonts = {
  display: 'Gabarito_700Bold',
  body: 'AtkinsonHyperlegibleNext_400Regular',
  bold: 'AtkinsonHyperlegibleNext_700Bold',
  code: 'AtkinsonHyperlegibleMono_400Regular',
} as const;

export const TAP = 44;
/** At this width and above, Home and Play use two columns. */
export const WIDE = 900;
