import { StyleSheet, Text, type TextProps } from 'react-native';

import { fonts, usePalette, type Palette } from '@/theme';

type Variant = 'display' | 'title' | 'heading' | 'lead' | 'body' | 'strong' | 'small' | 'code';

export function Txt({
  variant = 'body',
  color = 'ink',
  style,
  ...rest
}: TextProps & { variant?: Variant; color?: keyof Palette }) {
  const palette = usePalette();
  return <Text {...rest} style={[styles[variant], { color: palette[color] }, style]} />;
}

const styles = StyleSheet.create({
  display: { fontFamily: fonts.display, fontSize: 40, lineHeight: 44, letterSpacing: -0.6 },
  title: { fontFamily: fonts.display, fontSize: 27, lineHeight: 33, letterSpacing: -0.2 },
  heading: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26 },
  lead: { fontFamily: fonts.body, fontSize: 20, lineHeight: 30 },
  body: { fontFamily: fonts.body, fontSize: 17, lineHeight: 25 },
  strong: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 25 },
  small: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
  code: { fontFamily: fonts.code, fontSize: 13, lineHeight: 21 },
});
