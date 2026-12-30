import { Circle } from 'react-native-svg';

import { usePalette } from '@/theme';

export function Picture() {
  const palette = usePalette();
  return (
    <>
      {[[82, 14], [54, 8.5], [34, 5], [21, 3], [12, 1.8]].map(([x, r]) => (
        <Circle key={x} cx={x} cy={50} r={r} fill={palette.correction} />
      ))}
    </>
  );
}
