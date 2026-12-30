import { useAnimatedProps } from 'react-native-reanimated';
import { Circle, Line, Path } from 'react-native-svg';

import { loss, run, slope } from '@/math/gradientDescent';
import { usePalette } from '@/theme';
import { AnimatedCircle } from '@/ui/AnimatedCircle';
import { Label } from '@/ui/Drawing';

import type { StageProps } from '../types';
import type { Settings } from './settings';

const MIDDLE = 200;
const PER_W = 34;
const FLOOR = 196;
const PER_LOSS = 6;
/** Drawn a little past VIEW_LIMIT, so a ball that flies off is still in the picture. */
const CURVE_EDGE = 5.4;
const RADIUS = 10;

const toX = (w: number) => {
  'worklet';
  return MIDDLE + w * PER_W;
};
const toY = (w: number) => {
  'worklet';
  return FLOOR - loss(w) * PER_LOSS;
};

const curve = Array.from({ length: 61 }, (_, i) => {
  const w = -CURVE_EDGE + (i / 60) * 2 * CURVE_EDGE;
  return `${i === 0 ? 'M' : 'L'}${toX(w).toFixed(1)} ${toY(w).toFixed(1)}`;
}).join(' ');

export function Stage({ settings, tick, position }: StageProps<Settings>) {
  const palette = usePalette();
  const path = run(settings.learningRate);
  const w = path[tick] ?? 0;
  const before = path[tick - 1];

  const ball = useAnimatedProps(() => {
    const at = position.get();
    const i = Math.min(path.length - 1, Math.floor(at));
    const from = path[i] ?? 0;
    const to = path[i + 1] ?? from;
    const f = at - i;
    // Ease within each step, so you can see where one step ends and the next begins.
    const now = from + (to - from) * f * f * (3 - 2 * f);
    // Sit the ball on the inside of the curve instead of on the line.
    const rise = -2 * now * PER_LOSS;
    const length = Math.hypot(rise, PER_W);
    return { cx: toX(now) + (rise / length) * RADIUS, cy: toY(now) - (PER_W / length) * RADIUS };
  });

  // A short straight line that touches the curve at the ball: its tilt is the slope.
  const tilt = slope(w) * PER_LOSS;
  const reach = 44 / Math.hypot(PER_W, tilt);

  return (
    <>
      <Path d={curve} stroke={palette.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Label x={20} y={244} textAnchor="start" color="muted">weight w</Label>
      <Label x={200} y={26} color="muted">higher = more wrong</Label>
      <Line x1={toX(0)} x2={toX(0)} y1={FLOOR + 4} y2={FLOOR + 14} stroke={palette.good} strokeWidth={3} />
      <Label x={toX(0)} y={244} color="good" bold>lowest loss, w = 0</Label>

      {path.slice(0, tick).map((visited, i) => (
        <Circle key={i} cx={toX(visited)} cy={toY(visited)} r={4} fill={palette.surface} stroke={palette.correction} strokeWidth={2} />
      ))}

      <Line
        x1={toX(w) - PER_W * reach}
        y1={toY(w) + tilt * reach}
        x2={toX(w) + PER_W * reach}
        y2={toY(w) - tilt * reach}
        stroke={palette.correction}
        strokeWidth={3}
      />

      {before !== undefined && (
        <Path
          d={arrow(toX(before), toX(w), 220)}
          stroke={palette.correction}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <AnimatedCircle r={RADIUS} fill={palette.correction} animatedProps={ball} />
    </>
  );
}

function arrow(from: number, to: number, y: number): string {
  const direction = Math.sign(to - from);
  const head = Math.min(7, Math.abs(to - from) / 2) * direction;
  return `M${from} ${y} L${to} ${y} M${to - head} ${y - 5} L${to} ${y} L${to - head} ${y + 5}`;
}
