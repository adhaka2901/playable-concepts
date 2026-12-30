import { Circle, Path } from 'react-native-svg';

import { usePalette } from '@/theme';

export function Picture() {
  const palette = usePalette();
  const line = { strokeWidth: 5, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <>
      <Path d="M20 34 H80 M71 25 L80 34 L71 43" stroke={palette.forward} {...line} />
      <Path d="M80 68 H20 M29 59 L20 68 L29 77" stroke={palette.correction} {...line} />
      <Circle cx={50} cy={34} r={8} fill={palette.surface} stroke={palette.forward} strokeWidth={4} />
      <Circle cx={50} cy={68} r={8} fill={palette.correction} />
    </>
  );
}
