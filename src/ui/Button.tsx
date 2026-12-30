import { Pressable, StyleSheet } from 'react-native';

import { TAP, usePalette } from '@/theme';

import { Txt } from './Txt';

export function Button({
  label,
  onPress,
  kind = 'plain',
  disabled = false,
  grow = false,
  hint,
}: {
  label: string;
  onPress: () => void;
  kind?: 'main' | 'plain';
  disabled?: boolean;
  grow?: boolean;
  /** Spoken instead of the label when the label alone is unclear. */
  hint?: string;
}) {
  const palette = usePalette();
  const main = kind === 'main' && !disabled;
  return (
    <Pressable
      role="button"
      aria-label={hint ?? label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        grow && styles.grow,
        {
          backgroundColor: main ? palette.sun : palette.surface,
          borderColor: main ? palette.sun : palette.line,
          borderStyle: disabled ? 'dashed' : 'solid',
          transform: [{ translateY: pressed ? 2 : 0 }],
        },
      ]}
    >
      <Txt variant="strong" color={main ? 'onSun' : disabled ? 'muted' : 'ink'} numberOfLines={1}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    minWidth: TAP,
    paddingHorizontal: 16,
    borderRadius: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grow: { flex: 1 },
});
