import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Text as SvgText, type TextProps } from 'react-native-svg';

import { fonts, usePalette, type Palette } from '@/theme';

/** Every Play drawing uses this canvas, then scales to fit the screen. */
export const CANVAS = { width: 400, height: 250 } as const;

export function Drawing({ label, children }: { label: string; children: ReactNode }) {
  const palette = usePalette();
  return (
    <View role="img" aria-label={label} style={[styles.frame, { backgroundColor: palette.surface }]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}>
        {children}
      </Svg>
    </View>
  );
}

export function Label({
  color = 'ink',
  size = 13,
  bold = false,
  children,
  ...rest
}: Omit<TextProps, 'color'> & { color?: keyof Palette; size?: number; bold?: boolean }) {
  const palette = usePalette();
  return (
    <SvgText
      textAnchor="middle"
      {...rest}
      fill={palette[color]}
      fontSize={size}
      fontFamily={bold ? fonts.bold : fonts.body}
    >
      {children}
    </SvgText>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: CANVAS.width / CANVAS.height, borderRadius: 20, overflow: 'hidden' },
});
