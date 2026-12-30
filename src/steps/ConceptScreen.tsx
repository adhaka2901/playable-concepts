import { Stack, router } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { concepts } from '@/concepts/registry';
import type { Concept } from '@/concepts/types';
import { LAST_STEP, REVIEW_STEP, STEPS, goToStep, isFinished, progressFor, type ConceptProgress } from '@/progress/progress';
import { useProgress } from '@/progress/ProgressProvider';
import { WIDE, usePalette } from '@/theme';
import { Button } from '@/ui/Button';
import { Txt } from '@/ui/Txt';

import { CodeStep } from './CodeStep';
import { PlayStep } from './PlayStep';
import { PredictStep } from './PredictStep';
import { ProblemStep } from './ProblemStep';
import { ReviewStep } from './ReviewStep';
import { RuleStep } from './RuleStep';
import { StepBar } from './StepBar';

export interface StepProps {
  concept: Concept;
  state: ConceptProgress;
  update: (change: (state: ConceptProgress) => ConceptProgress) => void;
}

const screens = [ProblemStep, PredictStep, PlayStep, RuleStep, CodeStep, ReviewStep] as const;
const PREDICT = 1;
const PLAY = 2;

export function ConceptScreen({ concept, openReview }: { concept: Concept; openReview: boolean }) {
  const palette = usePalette();
  const wide = useWindowDimensions().width >= WIDE;
  const { progress, update: updateProgress } = useProgress();
  const state = progressFor(progress, concept.id);
  const update: StepProps['update'] = (change) => updateProgress(concept.id, change);
  const { step } = state;
  const goTo = (next: number) => update((old) => goToStep(old, next));

  // A review link from the map jumps to Review once, if that step is already open.
  useEffect(() => {
    if (!openReview) return;
    updateProgress(concept.id, (old) => (old.furthest === REVIEW_STEP ? goToStep(old, REVIEW_STEP) : old));
  }, [openReview, concept.id, updateProgress]);

  const Step = screens[step] ?? ProblemStep;
  const nextConcept = concepts[concepts.indexOf(concept) + 1];
  const openMap = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: palette.ground }]}>
      <Stack.Screen options={{ title: `${concept.title}: ${STEPS[step]}` }} />
      <View style={[styles.header, wide && styles.wideHeader]}>
        <Button label="Map" onPress={openMap} hint="Back to the map" />
        <Txt variant="heading" numberOfLines={1} style={styles.title}>{concept.title}</Txt>
        <StepBar step={step} furthest={state.furthest} onSelect={goTo} inline={wide} />
      </View>
      <ScrollView key={step} style={styles.fill} contentContainerStyle={[styles.content, step === PLAY && wide ? styles.wideContent : styles.readable]}>
        <Step concept={concept} state={state} update={update} />
      </ScrollView>
      <View style={[styles.footer, { borderColor: palette.line }]}>
        <View style={styles.footerRow}>
          {step > 0 ? <Button label="Back" onPress={() => goTo(step - 1)} /> : <View />}
          {step < LAST_STEP ? (
            <Button
              kind="main"
              label={`Next: ${STEPS[step + 1]}`}
              disabled={step === PREDICT && state.guess === null}
              onPress={() => goTo(step + 1)}
            />
          ) : nextConcept ? (
            <Button
              kind="main"
              label={`Next: ${nextConcept.title}`}
              hint={`Next concept: ${nextConcept.title}`}
              disabled={!isFinished(state)}
              onPress={() => router.replace({ pathname: '/concept/[id]', params: { id: nextConcept.id } })}
            />
          ) : (
            <Button kind="main" label="Back to the map" disabled={!isFinished(state)} onPress={openMap} />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 4, paddingHorizontal: 16, paddingTop: 10, width: '100%', maxWidth: 1184, alignSelf: 'center' },
  wideHeader: { paddingHorizontal: 32, paddingTop: 14, flexWrap: 'nowrap' },
  title: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 32 },
  readable: { maxWidth: 712 },
  wideContent: { maxWidth: 1184, paddingHorizontal: 32 },
  footer: { borderTopWidth: 1, paddingHorizontal: 16, paddingVertical: 10 },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, width: '100%', maxWidth: 1120, alignSelf: 'center' },
});
