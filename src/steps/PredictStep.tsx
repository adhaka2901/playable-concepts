import { StyleSheet, View } from 'react-native';

import { Choices } from '@/ui/Choices';
import { Txt } from '@/ui/Txt';

import type { StepProps } from './ConceptScreen';

export function PredictStep({ concept, state, update }: StepProps) {
  const { question, options } = concept.predict;
  return (
    <View style={styles.page}>
      <Txt variant="title" role="heading" aria-level={1}>What do you think happens?</Txt>
      <Txt variant="lead">{question}</Txt>
      <Choices
        label="Your guess"
        choices={options.map(({ id, label }) => ({ value: id, label }))}
        value={state.guess}
        onChange={(guess) => update((old) => ({ ...old, guess }))}
        disabled={state.guessChecked}
      />
      <Txt color="muted" aria-live="polite">
        {state.guessChecked
          ? 'You have already seen the answer, so your guess stays as it was.'
          : state.guess === null
            ? 'Pick one to unlock the controls. A wrong guess is fine, it helps the answer stick.'
            : 'Good. The controls are unlocked, so go and test your guess.'}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({ page: { gap: 18 } });
