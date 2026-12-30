import { useAnimatedProps, useDerivedValue } from 'react-native-reanimated';
import { G, Line, Rect } from 'react-native-svg';

import { formatPercent } from '@/math/format';
import { correctionLeft } from '@/math/vanishing';
import { usePalette } from '@/theme';
import { AnimatedCircle } from '@/ui/AnimatedCircle';
import { CANVAS, Label } from '@/ui/Drawing';

import type { StageProps } from '../types';
import type { Settings } from './settings';

const EDGE = 10;
const TRACK = 58;
const FULL_RADIUS = 16;
const FLOOR = 208;
const FULL_BAR = 84;

export function Stage({ settings, tick, position }: StageProps<Settings>) {
  const palette = usePalette();
  const { activation, layers, input } = settings;
  // Index 0 is the loss (100%), then the last layer, and so on back to layer 1.
  const left = [1, ...correctionLeft(activation, layers, input)];
  const column = (CANVAS.width - 2 * EDGE) / (layers + 1);
  const toX = (stop: number) => CANVAS.width - EDGE - column * (stop + 0.5);
  const barWidth = Math.min(34, column - 10);

  const xs = left.map((_, stop) => toX(stop));
  // Area, not width, shows the share: a quarter of the correction is a quarter of the ink.
  const radii = left.map((share) => Math.sqrt(share) * FULL_RADIUS);

  const now = useDerivedValue(() => {
    const at = position.get();
    const i = Math.min(xs.length - 1, Math.floor(at));
    const go = Math.min(1, (at - i) * 1.5);
    const f = go * go * (3 - 2 * go);
    const x = xs[i] ?? 0;
    const r = radii[i] ?? 0;
    return { cx: x + ((xs[i + 1] ?? x) - x) * f, r: r + ((radii[i + 1] ?? r) - r) * f };
  });
  // A dashed ring keeps the starting size in view and marks the spot when the ball is tiny.
  const ball = useAnimatedProps(() => now.get());
  const ring = useAnimatedProps(() => ({ cx: now.get().cx }));

  return (
    <>
      <Label x={CANVAS.width - 12} y={20} textAnchor="end" color="correction" bold>The correction travels left, away from the loss</Label>
      <Line x1={toX(layers)} x2={toX(0)} y1={TRACK} y2={TRACK} stroke={palette.line} strokeWidth={3} />

      {left.map((share, stop) => {
        const x = toX(stop);
        const reached = tick >= stop;
        const height = share * FULL_BAR;
        const isLoss = stop === 0;
        return (
          <G key={stop}>
            {!isLoss && (
              <Rect x={x - barWidth / 2} y={TRACK - 24} width={barWidth} height={48} rx={8} fill="none" stroke={reached ? palette.ink : palette.line} strokeWidth={2} />
            )}
            <Rect x={x - barWidth / 2} y={FLOOR - FULL_BAR} width={barWidth} height={FULL_BAR} rx={4} fill={palette.ground} />
            {reached && share > 0 && (
              <Rect x={x - barWidth / 2} y={FLOOR - Math.max(1, height)} width={barWidth} height={Math.max(1, height)} rx={Math.min(4, height / 2)} fill={palette.correction} />
            )}
            <Label x={x} y={FLOOR - FULL_BAR - 8} size={layers > 6 ? 11 : 13} bold color={reached ? 'ink' : 'muted'}>
              {reached ? formatPercent(share) : '?'}
            </Label>
            <Label x={x} y={FLOOR + 17} bold={!isLoss}>{isLoss ? 'Loss' : String(layers - stop + 1)}</Label>
          </G>
        );
      })}
      <Label x={EDGE + (column * layers) / 2} y={FLOOR + 33} color="muted" size={12}>
        {layers === 1 ? 'layer' : 'layer number, 1 is next to the input'}
      </Label>

      <AnimatedCircle cy={TRACK} r={FULL_RADIUS - 1} fill="none" stroke={palette.correction} strokeWidth={1.5} strokeDasharray="3 4" animatedProps={ring} />
      <AnimatedCircle cy={TRACK} fill={palette.correction} animatedProps={ball} />
    </>
  );
}
