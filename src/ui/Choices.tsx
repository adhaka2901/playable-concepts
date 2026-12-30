import { Pressable, StyleSheet, View } from 'react-native';

import { radioKeyProps } from '@/platform/radioKeys';
import { TAP, usePalette } from '@/theme';

import { Txt } from './Txt';

export interface Choice<T> {
  value: T;
  label: string;
}

/** Pick one. "list" stacks full-width answers, "row" is a compact switch. */
export function Choices<T extends string | number>({
  label,
  choices,
  value,
  onChange,
  layout = 'list',
  disabled = false,
}: {
  label: string;
  choices: readonly Choice<T>[];
  value: T | null;
  onChange: (value: T) => void;
  layout?: 'list' | 'row';
  disabled?: boolean;
}) {
  const palette = usePalette();
  const row = layout === 'row';

  const move = (from: number, by: 1 | -1) => {
    const next = (from + by + choices.length) % choices.length;
    const choice = choices[next];
    if (choice && !disabled) onChange(choice.value);
  };

  return (
    <View role="radiogroup" aria-label={label} style={row ? styles.row : styles.list}>
      {choices.map((choice, index) => {
        const selected = choice.value === value;
        return (
          <Pressable
            key={choice.value}
            role="radio"
            aria-checked={selected}
            aria-disabled={disabled}
            aria-label={choice.label}
            disabled={disabled}
            onPress={() => onChange(choice.value)}
            {...radioKeyProps({
              select: () => !disabled && onChange(choice.value),
              move: (by) => move(index, by),
            })}
            style={[
              styles.choice,
              row ? styles.rowChoice : styles.listChoice,
              {
                backgroundColor: palette.surface,
                borderColor: selected ? palette.ink : palette.line,
                borderStyle: disabled && !selected ? 'dashed' : 'solid',
              },
            ]}
          >
            {!row && (
              <View style={[styles.ring, { borderColor: selected ? palette.ink : palette.muted }]}>
                {selected && <View style={[styles.dot, { backgroundColor: palette.ink }]} />}
              </View>
            )}
            <Txt
              variant={row ? (selected ? 'strong' : 'body') : 'body'}
              color={selected || !disabled ? 'ink' : 'muted'}
              style={row ? styles.rowLabel : styles.listLabel}
            >
              {choice.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  row: { flexDirection: 'row', gap: 8 },
  choice: { minHeight: TAP, borderWidth: 2, borderRadius: 14, justifyContent: 'center' },
  listChoice: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 12, padding: 14 },
  rowChoice: { flex: 1, paddingHorizontal: 6, alignItems: 'center' },
  ring: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  listLabel: { flex: 1 },
  rowLabel: { fontSize: 16, textAlign: 'center' },
});
