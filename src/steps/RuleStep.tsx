import { StyleSheet, View } from 'react-native';

import { usePalette } from '@/theme';
import { Txt } from '@/ui/Txt';

import type { StepProps } from './ConceptScreen';

export function RuleStep({ concept, state }: StepProps) {
  const palette = usePalette();
  const { intro, lines, takeaway } = concept.open(state.play?.settings).rule(state.play?.tick ?? 0);
  return (
    <View style={styles.page}>
      <Txt variant="title" role="heading" aria-level={1}>The rule behind it</Txt>
      <Txt variant="lead">{intro}</Txt>
      {lines.map(({ say, symbols, numbers }, i) => (
        <View key={symbols} style={styles.line}>
          <Txt variant="heading" color="muted" style={styles.count}>{i + 1}</Txt>
          <View style={styles.words}>
            <Txt>{say}</Txt>
            <View style={[styles.formula, { backgroundColor: palette.surface }]}>
              <Txt color="muted">{symbols}</Txt>
              <Txt variant="heading">{numbers}</Txt>
            </View>
          </View>
        </View>
      ))}
      <Txt>{takeaway}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: 18 },
  line: { flexDirection: 'row', gap: 12 },
  count: { width: 18 },
  words: { flex: 1, gap: 8 },
  formula: { borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, gap: 4 },
});
