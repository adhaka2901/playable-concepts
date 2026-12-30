import { Circle, Path } from 'react-native-svg';

import { usePalette } from '@/theme';

export function Picture() {
  const palette = usePalette();
  return (
    <>
      <Path d="M14 22 Q50 134 86 22" stroke={palette.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
      <Circle cx={32} cy={40} r={9} fill={palette.correction} />
    </>
  );
}
