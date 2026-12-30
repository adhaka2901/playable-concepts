import { ScrollView, StyleSheet, View } from 'react-native';

import { usePalette } from '@/theme';
import { Txt } from '@/ui/Txt';

import type { StepProps } from './ConceptScreen';

export function CodeStep({ concept, state }: StepProps) {
  const palette = usePalette();
  const { source, prints } = concept.open(state.play?.settings).code;
  return (
    <View style={styles.page}>
      <Txt variant="title" role="heading" aria-level={1}>The same thing in PyTorch</Txt>
      <Txt>
        PyTorch is a free Python library for building networks. This uses your settings from Play, and PyTorch does the backward work when you call backward().
      </Txt>
      <CodeBox text={source} background={palette.surface} />
      <Txt variant="heading" role="heading" aria-level={2}>It prints</Txt>
      <CodeBox text={prints} background={palette.surface} />
    </View>
  );
}

function CodeBox({ text, background }: { text: string; background: string }) {
  return (
    <ScrollView horizontal style={[styles.box, { backgroundColor: background }]} contentContainerStyle={styles.inside}>
      <Txt variant="code" selectable>{text}</Txt>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { gap: 14 },
  box: { borderRadius: 14 },
  inside: { padding: 14 },
});
