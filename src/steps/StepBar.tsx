import { Pressable, StyleSheet, View } from 'react-native';

import { STEPS } from '@/progress/progress';
import { fonts, usePalette } from '@/theme';
import { Txt } from '@/ui/Txt';

/** Six stops on a track. Steps you have reached are open, later ones are locked. */
export function StepBar({ step, furthest, onSelect, inline }: {
  step: number;
  furthest: number;
  onSelect: (step: number) => void;
  inline: boolean;
}) {
  const palette = usePalette();
  return (
    <View role="navigation" aria-label="Steps" style={inline ? styles.inline : styles.full}>
      {STEPS.map((name, i) => {
        const open = i <= furthest;
        const here = i === step;
        return (
          <Pressable
            key={name}
            role="button"
            aria-label={`Step ${i + 1}, ${name}${here ? ', you are here' : open ? '' : ', locked'}`}
            aria-current={here ? 'step' : undefined}
            aria-disabled={!open}
            disabled={!open}
            onPress={() => onSelect(i)}
            style={styles.stop}
          >
            <View style={[styles.track, i === 0 && styles.firstTrack, i === STEPS.length - 1 && styles.lastTrack, { backgroundColor: palette.line }]} />
            {i <= furthest && i > 0 && <View style={[styles.track, styles.lastTrack, { backgroundColor: palette.sun }]} />}
            {i < furthest && <View style={[styles.track, styles.firstTrack, { backgroundColor: palette.sun }]} />}
            <View style={[styles.dot, here && styles.here, {
              backgroundColor: here ? palette.ink : open ? palette.sun : palette.ground,
              borderColor: here ? palette.ink : open ? palette.sun : palette.line,
            }]} />
            <Txt variant="small" color={here || open ? 'ink' : 'muted'} style={here ? [styles.label, styles.hereLabel] : styles.label} numberOfLines={1}>{name}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flexDirection: 'row', width: '100%' },
  inline: { flexDirection: 'row', width: 520 },
  stop: { flex: 1, height: 52, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 4 },
  track: { position: 'absolute', top: 13, height: 6, left: 0, right: 0 },
  firstTrack: { left: '50%' },
  lastTrack: { right: '50%' },
  dot: { position: 'absolute', top: 9, width: 14, height: 14, borderRadius: 7, borderWidth: 3 },
  here: { top: 6, width: 20, height: 20, borderRadius: 10 },
  label: { fontSize: 14, lineHeight: 18 },
  hereLabel: { fontFamily: fonts.bold },
});
