import { Pressable, StyleSheet, View } from 'react-native';

import { TAP, usePalette } from '@/theme';

import { Txt } from './Txt';

/** Moves through a fixed list of values with a minus and a plus button. */
export function Stepper({
  label,
  values,
  value,
  onChange,
  format,
  disabled = false,
}: {
  label: string;
  values: readonly number[];
  value: number;
  onChange: (value: number) => void;
  format: (value: number) => string;
  disabled?: boolean;
}) {
  const palette = usePalette();
  const index = values.indexOf(value);

  const button = (sign: '\u2212' | '+', by: 1 | -1) => {
    const next = values[index + by];
    const off = disabled || next === undefined;
    return (
      <Pressable
        role="button"
        aria-label={`${by > 0 ? 'Raise' : 'Lower'} ${label.toLowerCase()}`}
        aria-disabled={off}
        disabled={off}
        onPress={() => next !== undefined && onChange(next)}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: palette.surface,
            borderColor: palette.line,
            borderStyle: off ? 'dashed' : 'solid',
            transform: [{ translateY: pressed ? 2 : 0 }],
          },
        ]}
      >
        <Txt variant="heading" color={off ? 'muted' : 'ink'}>{sign}</Txt>
      </Pressable>
    );
  };

  return (
    <View style={styles.wrap}>
      <Txt variant="small" color="muted">{label}</Txt>
      <View style={styles.row}>
        {button('\u2212', -1)}
        <Txt variant="heading" style={styles.value} aria-live="polite">{format(value)}</Txt>
        {button('+', 1)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: 4, minWidth: 150 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  button: { width: 48, height: TAP + 2, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  value: { flex: 1, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
