import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { isDue } from '@/math/review';
import { recordAnswer } from '@/progress/progress';
import { describeDay, useToday } from '@/progress/useToday';
import { usePalette } from '@/theme';
import { Button } from '@/ui/Button';
import { Choices } from '@/ui/Choices';
import { Txt } from '@/ui/Txt';

import type { StepProps } from './ConceptScreen';

export function ReviewStep({ concept, state, update }: StepProps) {
  const palette = usePalette();
  const today = useToday();
  const { question, options, correct, explanation } = concept.review;
  const [choice, setChoice] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);

  const { review } = state;
  const open = !answered && (review === null || isDue(review, today));
  const right = choice === correct;
  const next = review?.due
    ? `This question comes back ${describeDay(review.due, today)}.`
    : 'You have passed all three reviews. This one is done.';

  const check = () => {
    setAnswered(true);
    update((old) => recordAnswer(old, right, today));
  };

  if (!open && !answered) {
    return (
      <View style={styles.page}>
        <Txt variant="title" role="heading" aria-level={1}>Nothing to review yet</Txt>
        <Txt variant="lead">{next}</Txt>
        <Txt color="muted">Waiting a little before you answer again is what makes it stick.</Txt>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <Txt variant="title" role="heading" aria-level={1}>{question}</Txt>
      <Choices
        label="Your answer"
        choices={options.map(({ id, label }) => ({ value: id, label }))}
        value={choice}
        onChange={setChoice}
        disabled={answered}
      />
      {answered ? (
        <View aria-live="polite" style={[styles.result, { backgroundColor: palette.surface, borderColor: right ? palette.good : palette.correction }]}>
          <Txt variant="heading" color={right ? 'good' : 'correction'}>{right ? 'Right' : 'Not quite'}</Txt>
          {!right && <Txt>{`The answer is: ${options.find((o) => o.id === correct)?.label ?? ''}.`}</Txt>}
          <Txt>{explanation}</Txt>
          <Txt variant="strong">{next}</Txt>
        </View>
      ) : (
        <Button kind="main" label="Check answer" disabled={choice === null} onPress={check} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: 18 },
  result: { borderWidth: 2, borderRadius: 16, padding: 16, gap: 8 },
});
