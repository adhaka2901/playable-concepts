import { StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';

import { usePalette } from '@/theme';
import { Txt } from '@/ui/Txt';

import type { StepProps } from './ConceptScreen';

export function ProblemStep({ concept }: StepProps) {
  const palette = usePalette();
  const { Picture } = concept;
  return (
    <View style={styles.page}>
      <View style={styles.top}>
        <Txt variant="title" role="heading" aria-level={1} style={styles.title}>Why we need it</Txt>
        <Svg width={92} height={92} viewBox="0 0 100 100" aria-hidden><Picture /></Svg>
      </View>
      <Txt variant="lead">{concept.problem.join(' ')}</Txt>
      <View style={[styles.words, { borderColor: palette.line }]}>
        <Txt variant="heading" role="heading" aria-level={2}>Words you’ll meet</Txt>
        {concept.words.map(({ term, meaning }) => (
          <View key={term}>
            <Txt variant="strong">{term}</Txt>
            <Txt>{meaning}</Txt>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: 18 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  title: { flex: 1 },
  words: { gap: 14, borderTopWidth: 1, paddingTop: 20, marginTop: 6 },
});
