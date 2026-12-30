import { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import type { Readout } from '@/concepts/types';
import { WIDE, usePalette } from '@/theme';
import { Button } from '@/ui/Button';
import { Drawing } from '@/ui/Drawing';
import { Txt } from '@/ui/Txt';
import { usePlayback } from '@/ui/usePlayback';

import type { StepProps } from './ConceptScreen';

export function PlayStep({ concept, state, update }: StepProps) {
  const wide = useWindowDimensions().width >= WIDE;
  const session = concept.open(state.play?.settings);
  const playback = usePlayback(session.ticks, concept.msPerTick, state.play?.tick ?? 0);
  const { tick, playing, finished } = playback;
  const locked = state.guess === null;

  // Rule and Code show the numbers from here, so keep the last whole tick.
  const savedTick = state.play?.tick;
  useEffect(() => {
    if (tick !== savedTick) update((old) => ({ ...old, play: { settings: session.settings, tick } }));
    // Only a new tick should save. The other values are read as they are now.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  const testedNow = finished && session.testsGuess && !locked && !state.guessChecked;
  useEffect(() => {
    if (testedNow) update((old) => ({ ...old, guessChecked: true }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testedNow]);

  const change = (settings: unknown) => {
    playback.reset();
    update((old) => ({ ...old, play: { settings, tick: 0 } }));
  };

  const caption = session.caption(tick);
  const buttons = (
    <View style={styles.buttons}>
      <Button
        grow
        kind="main"
        label={playing ? 'Pause' : 'Play'}
        disabled={locked}
        onPress={playing ? playback.pause : playback.play}
      />
      <Button grow label="One step" disabled={locked || playing || finished} onPress={playback.stepForward} />
      <Button grow label="Replay" disabled={locked} onPress={playback.replay} />
    </View>
  );

  return (
    <View style={wide ? styles.wide : styles.narrow}>
      <View style={wide ? styles.stageColumn : styles.block}>
        <Txt variant="title" role="heading" aria-level={1} style={!wide && styles.narrowTitle}>{concept.tagline}</Txt>
        <Drawing label={caption}>{session.stage(tick, playback.position)}</Drawing>
        <Txt aria-live="polite" style={styles.caption}>{caption}</Txt>
        <Txt variant="small" color="muted">{session.assumptions}</Txt>
      </View>
      <View style={wide ? styles.controlColumn : styles.block}>
        {locked && (
          <View style={styles.block}>
            <Txt>Make a guess first. That unlocks the controls.</Txt>
            <Button label="Go to Predict" kind="main" onPress={() => update((old) => ({ ...old, step: 1 }))} />
          </View>
        )}
        {buttons}
        <Verdict
          concept={concept}
          state={state}
          testsGuess={session.testsGuess}
          restore={() => change(concept.initial)}
        />
        {session.controls(change, locked)}
        <Readouts items={session.readouts(tick)} />
      </View>
    </View>
  );
}

function Verdict({ concept, state, testsGuess, restore }: Pick<StepProps, 'concept' | 'state'> & {
  testsGuess: boolean;
  restore: () => void;
}) {
  const palette = usePalette();
  const { options, correct, explanation } = concept.predict;
  const labelOf = (id: string | null) => options.find((option) => option.id === id)?.label ?? '';
  if (state.guess === null) return null;

  if (!state.guessChecked) {
    return testsGuess ? null : (
      <View style={styles.block}>
        <Txt variant="small" color="muted">Your guess was about the starting settings.</Txt>
        <Button label="Go back to them" onPress={restore} />
      </View>
    );
  }

  const right = state.guess === correct;
  return (
    <View aria-live="polite" style={[styles.verdict, { backgroundColor: palette.surface, borderColor: right ? palette.good : palette.correction }]}>
      <Txt variant="heading" color={right ? 'good' : 'correction'}>{right ? 'Your guess was right' : 'Your guess was different'}</Txt>
      {!right && <Txt variant="small">{`You said: ${labelOf(state.guess)}. What happened: ${labelOf(correct)}.`}</Txt>}
      <Txt variant="small">{explanation}</Txt>
      <Txt variant="small">
        <Txt variant="strong" style={styles.now}>Now you: </Txt>
        {concept.tryNext}
      </Txt>
    </View>
  );
}

function Readouts({ items }: { items: Readout[] }) {
  const palette = usePalette();
  return (
    <View style={styles.readouts}>
      {items.map(({ label, value, color = 'ink' }) => (
        <View key={label} style={[styles.readout, items.length === 3 && styles.third, { borderColor: palette.line }]}>
          <Txt variant="small" color="muted">{label}</Txt>
          <Txt variant="title" color={color} style={styles.number}>{value}</Txt>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  narrow: { gap: 10 },
  narrowTitle: { fontSize: 22, lineHeight: 27 },
  wide: { flexDirection: 'row', gap: 40, alignItems: 'flex-start' },
  block: { gap: 10 },
  stageColumn: { flex: 3, gap: 12 },
  controlColumn: { flex: 2, gap: 16 },
  // Two lines are always reserved, so the buttons below do not jump as captions change.
  caption: { minHeight: 50 },
  buttons: { flexDirection: 'row', gap: 8 },
  verdict: { borderWidth: 2, borderRadius: 16, padding: 14, gap: 6 },
  now: { fontSize: 15, lineHeight: 21 },
  readouts: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 10 },
  readout: { flexGrow: 1, flexBasis: '40%', borderTopWidth: 2, paddingTop: 6 },
  third: { flexBasis: '28%' },
  number: { fontVariant: ['tabular-nums'] },
});
