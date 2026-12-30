import { Link } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { concepts } from '@/concepts/registry';
import type { Concept } from '@/concepts/types';
import { upcoming } from '@/concepts/upcoming';
import { isDue, type Day } from '@/math/review';
import { STEPS, isFinished, progressFor, type ConceptProgress } from '@/progress/progress';
import { useProgress } from '@/progress/ProgressProvider';
import { describeDay, useToday } from '@/progress/useToday';
import { usePalette } from '@/theme';
import { Txt } from '@/ui/Txt';

/** The track weaves inside this left-hand strip. Text sits to the right of it. */
const STRIP = 124;
const STOP_Y = 56;
const DISC = 46;
const SMALL = 13;

const titles = new Map([...concepts, ...upcoming].map((c) => [c.id, c.title]));
const total = concepts.length + upcoming.length;
const stopX = (index: number) => (index % 2 === 0 ? 50 : 66);

function builds(items: { id: string; how: string }[]): string {
  if (items.length === 0) return 'Start here. You need nothing before this.';
  return items.map(({ id, how }) => `Builds on ${(titles.get(id) ?? id).replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}: ${how}.`).join(' ');
}

export function TrackMap() {
  const palette = usePalette();
  const { progress } = useProgress();
  const today = useToday();
  const done = concepts.map((c) => isFinished(progressFor(progress, c.id)));

  return (
    <View role="list" aria-label="Map of concepts">
      {concepts.map((concept, i) => (
        <Stop key={concept.id} index={i} litAbove={done[i - 1] ?? false} litBelow={done[i] ?? false}
          marker={<Disc concept={concept} steps={stepsDone(progressFor(progress, concept.id))} index={i} />}
        >
          <ConceptLink concept={concept} state={progressFor(progress, concept.id)} today={today} />
        </Stop>
      ))}
      <View style={styles.later}>
        <View style={[styles.laterTrack, { backgroundColor: done[concepts.length - 1] ? palette.sun : palette.line }]} />
        <Txt variant="title" role="heading" aria-level={2}>Coming later</Txt>
      </View>
      {upcoming.map((concept, i) => (
        <Stop key={concept.id} index={concepts.length + i} small>
          <View style={styles.text}>
            <Txt variant="heading">{concept.title}</Txt>
            <Txt>{concept.tagline}</Txt>
            <Txt variant="small" color="muted">{builds(concept.buildsOn)}</Txt>
          </View>
        </Stop>
      ))}
    </View>
  );
}

function stepsDone(state: ConceptProgress): number {
  return isFinished(state) ? STEPS.length : state.furthest;
}

function status(state: ConceptProgress, today: Day): string {
  if (isDue(state.review, today)) return 'Review is due today';
  if (state.review) {
    return state.review.due === null ? 'Finished, all reviews passed' : `Finished, next review ${describeDay(state.review.due, today)}`;
  }
  if (state.furthest === 0) return 'Start';
  return `Continue at step ${state.step + 1} of ${STEPS.length}, ${STEPS[state.step]}`;
}

function ConceptLink({ concept, state, today }: { concept: Concept; state: ConceptProgress; today: Day }) {
  const palette = usePalette();
  const label = status(state, today);
  const finished = isFinished(state);
  return (
    <Link asChild href={{ pathname: '/concept/[id]', params: { id: concept.id } }}>
      <Pressable aria-label={`${concept.title}. ${label}`} style={StyleSheet.flatten([styles.text, styles.link])}>
        <Txt variant="title">{concept.title}</Txt>
        <Txt>{concept.tagline}</Txt>
        <Txt variant="small" color="muted">{builds(concept.buildsOn)}</Txt>
        <View style={[styles.status, { backgroundColor: finished ? palette.surface : palette.sun }]}>
          <Txt variant="strong" color={finished ? 'ink' : 'onSun'} style={styles.statusText}>{label}</Txt>
        </View>
      </Pressable>
    </Link>
  );
}

function Stop({ index, small = false, litAbove = false, litBelow = false, marker, children }: {
  index: number;
  small?: boolean;
  litAbove?: boolean;
  litBelow?: boolean;
  marker?: ReactNode;
  children: ReactNode;
}) {
  const palette = usePalette();
  const [height, setHeight] = useState(180);
  const y = small ? 22 : STOP_Y;
  const x = stopX(index);
  // Each row carries the track all the way over to the next stop, so rows always join up.
  const nextX = stopX(index + 1);
  const track = { strokeWidth: small ? 6 : 10, fill: 'none', strokeLinecap: 'butt' } as const;

  return (
    <View role="listitem" style={small ? styles.smallStop : styles.stop} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      <Svg width={STRIP} height={height} style={styles.strip} aria-hidden>
        {index > 0 && (
          <Path d={`M${x} 0 V${y}`} stroke={litAbove ? palette.sun : palette.line} {...track} />
        )}
        {index < total - 1 && (
          <Path d={`M${x} ${y} C${x} ${(y + height) / 2} ${nextX} ${(y + height) / 2} ${nextX} ${height}`} stroke={litBelow ? palette.sun : palette.line} {...track} />
        )}
        {marker ?? <Circle cx={x} cy={y} r={SMALL} fill={palette.ground} stroke={palette.line} strokeWidth={5} />}
      </Svg>
      {children}
    </View>
  );
}

/** The concept's picture inside a ring with one segment per step. */
function Disc({ concept, steps, index }: { concept: Concept; steps: number; index: number }) {
  const palette = usePalette();
  const x = stopX(index);
  const { Picture } = concept;
  const slice = (2 * Math.PI) / STEPS.length;
  const gap = 0.09;
  const at = (angle: number) => `${x + DISC * Math.sin(angle)} ${STOP_Y - DISC * Math.cos(angle)}`;
  return (
    <>
      <Circle cx={x} cy={STOP_Y} r={DISC + 4} fill={palette.ground} />
      <Circle cx={x} cy={STOP_Y} r={DISC - 6} fill={palette.surface} />
      {STEPS.map((name, i) => (
        <Path
          key={name}
          d={`M${at(i * slice + gap)} A${DISC} ${DISC} 0 0 1 ${at((i + 1) * slice - gap)}`}
          stroke={i < steps ? palette.sun : palette.line}
          strokeWidth={7}
          fill="none"
        />
      ))}
      <G transform={`translate(${x - 29} ${STOP_Y - 29}) scale(0.58)`}>
        <Picture />
      </G>
    </>
  );
}

const styles = StyleSheet.create({
  stop: { paddingLeft: STRIP + 8, paddingBottom: 30, minHeight: 170 },
  smallStop: { paddingLeft: STRIP + 8, paddingBottom: 24, minHeight: 80 },
  strip: { position: 'absolute', left: 0, top: 0 },
  text: { gap: 4, paddingTop: 8 },
  link: { borderRadius: 14 },
  status: { alignSelf: 'flex-start', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8, marginTop: 8, minHeight: 44, justifyContent: 'center' },
  statusText: { fontSize: 16, lineHeight: 21 },
  laterTrack: { position: 'absolute', top: 0, bottom: 0, left: stopX(concepts.length) - 5, width: 10 },
  later: { paddingLeft: STRIP + 8, paddingTop: 12, paddingBottom: 16 },
});
