import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { concepts } from '@/concepts/registry';
import { isDue } from '@/math/review';
import { isFinished, progressFor } from '@/progress/progress';
import { useProgress } from '@/progress/ProgressProvider';
import { describeDay, useToday } from '@/progress/useToday';
import { usePalette } from '@/theme';
import { Button } from '@/ui/Button';
import { Txt } from '@/ui/Txt';

/** Progress so far, and what to review today. */
export function TodayPanel() {
  const palette = usePalette();
  const { progress, saveFailed } = useProgress();
  const today = useToday();

  const finished = concepts.filter((c) => isFinished(progressFor(progress, c.id))).length;
  const due = concepts.filter((c) => isDue(progressFor(progress, c.id).review, today));
  const nextDue = concepts
    .flatMap((concept) => {
      const day = progressFor(progress, concept.id).review?.due;
      return day == null || day <= today ? [] : [{ concept, day }];
    })
    .sort((a, b) => a.day.localeCompare(b.day))[0];

  return (
    <View style={[styles.panel, { backgroundColor: palette.surface }]}>
      <Txt variant="heading">{`${finished} of ${concepts.length} concepts finished`}</Txt>
      <View style={styles.row} aria-hidden>
        {concepts.map((concept, i) => (
          <View key={concept.id} style={[styles.bar, { backgroundColor: i < finished ? palette.sun : palette.ground, borderColor: palette.line }]} />
        ))}
      </View>

      <Txt variant="heading" style={styles.due}>Due for review</Txt>
      {due.length > 0 ? (
        due.map((concept) => (
          <Button
            key={concept.id}
            kind="main"
            label={`Review ${concept.title.toLowerCase()}`}
            onPress={() => router.push({ pathname: '/concept/[id]', params: { id: concept.id, step: 'review' } })}
          />
        ))
      ) : (
        <Txt color="muted">
          {nextDue
            ? `Nothing today. ${nextDue.concept.title} comes up ${describeDay(nextDue.day, today)}.`
            : finished > 0
              ? 'Nothing left. You have passed every review so far.'
              : 'Nothing yet. Finish a concept and its question comes back after 1, 3 and 7 days.'}
        </Txt>
      )}
      {saveFailed && (
        <Txt variant="small" color="correction">
          Your progress can’t be saved on this device right now. A private window or full storage can cause this.
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 20, padding: 18, gap: 10 },
  row: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 12, borderRadius: 6, borderWidth: 1 },
  due: { marginTop: 8 },
});
