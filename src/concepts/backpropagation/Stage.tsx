import type { ReactNode } from 'react';
import { useAnimatedProps } from 'react-native-reanimated';
import { Circle, G, Line, Path, Rect } from 'react-native-svg';

import { backward, forward, update } from '@/math/backprop';
import { formatNumber as num } from '@/math/format';
import { usePalette, type Palette } from '@/theme';
import { AnimatedCircle } from '@/ui/AnimatedCircle';
import { Label } from '@/ui/Drawing';

import type { StageProps } from '../types';
import { network, type Settings } from './settings';

/** Left to right: input, first weight, hidden, second weight, output, loss. */
const AT = { x: 36, w1: 101, h: 166, w2: 231, y: 296, loss: 364 } as const;
const TOP = 76;
const BOTTOM = 178;

/** Where the travelling ball is at each whole tick. */
const ROUTE_X = [AT.x, AT.h, AT.y, AT.loss, AT.y, AT.w2, AT.h, AT.w1, AT.w1];
const ROUTE_Y = [TOP, TOP, TOP, TOP, BOTTOM, BOTTOM, BOTTOM, BOTTOM, TOP];
const LIFT = 34;

export function Stage({ settings, tick, position }: StageProps<Settings>) {
  const palette = usePalette();
  const net = network(settings);
  const { h, y, loss } = forward(net);
  const { dy, dw2, dh, dw1 } = backward(net);
  const after = update(net);
  const updated = tick >= 8;

  const ball = useAnimatedProps(() => {
    const at = position.get();
    const i = Math.min(ROUTE_X.length - 1, Math.floor(at));
    const raw = at - i;
    // Travel in the first half of a tick, then wait so the new number can be read.
    const go = Math.min(1, raw * 2);
    const f = go * go * (3 - 2 * go);
    const x = ROUTE_X[i] ?? 0;
    const yNow = ROUTE_Y[i] ?? 0;
    const cx = x + ((ROUTE_X[i + 1] ?? x) - x) * f;
    const cy = yNow + ((ROUTE_Y[i + 1] ?? yNow) - yNow) * f;
    // Ride just above the numbers, so the ball never covers one.
    return { cx, cy: cy - LIFT };
  });

  return (
    <>
      <Label x={12} y={18} textAnchor="start" color="forward" bold>Forward: make a guess</Label>
      <Label x={12} y={240} textAnchor="start" color="correction" bold>Backward: send the correction</Label>

      <Line x1={AT.x} x2={AT.loss} y1={TOP} y2={TOP} stroke={palette.line} strokeWidth={4} />
      <Path d={`M${AT.loss} ${TOP + 48} V${BOTTOM} H${AT.w1}`} stroke={palette.line} strokeWidth={4} fill="none" strokeDasharray="2 8" strokeLinecap="round" />

      <Neuron x={AT.x} name="input" value={num(net.x)} shown />
      <Weight x={AT.w1} name="weight 1" value={num(updated ? after.w1 : net.w1)} changed={updated} />
      <Neuron x={AT.h} name="hidden" value={num(h)} shown={tick >= 1} />
      <Weight x={AT.w2} name="weight 2" value={num(updated ? after.w2 : net.w2)} changed={updated} />
      <Neuron x={AT.y} name="output" value={num(y)} shown={tick >= 2} />
      <Tag x={AT.loss} y={TOP} color="ink" shown={tick >= 3}>{num(loss)}</Tag>
      <Label x={AT.loss} y={TOP + 38} color="muted">loss</Label>

      <Tag x={AT.y} y={BOTTOM} color="correction" shown={tick >= 4}>{num(dy)}</Tag>
      <Label x={AT.y} y={BOTTOM + 32} color="muted">output</Label>
      <Tag x={AT.w2} y={BOTTOM} color="correction" shown={tick >= 5}>{num(dw2)}</Tag>
      <Label x={AT.w2} y={BOTTOM + 32} color="muted">weight 2</Label>
      <Tag x={AT.h} y={BOTTOM} color="correction" shown={tick >= 6}>{num(dh)}</Tag>
      <Label x={AT.h} y={BOTTOM + 32} color="muted">hidden</Label>
      <Tag x={AT.w1} y={BOTTOM} color="correction" shown={tick >= 7}>{num(dw1)}</Tag>
      <Label x={AT.w1} y={BOTTOM + 32} color="muted">weight 1</Label>

      <AnimatedCircle r={8} fill={tick >= 3 ? palette.correction : palette.forward} animatedProps={ball} />
    </>
  );
}

function Neuron({ x, name, value, shown }: { x: number; name: string; value: string; shown: boolean }) {
  const palette = usePalette();
  return (
    <G>
      <Circle cx={x} cy={TOP} r={22} fill={palette.surface} stroke={shown ? palette.forward : palette.line} strokeWidth={3} />
      <Label x={x} y={TOP + 6} size={16} bold color={shown ? 'forward' : 'muted'}>{shown ? value : '?'}</Label>
      <Label x={x} y={TOP + 38} color="muted">{name}</Label>
    </G>
  );
}

function Weight({ x, name, value, changed }: { x: number; name: string; value: string; changed: boolean }) {
  return (
    <G>
      <Tag x={x} y={TOP} color={changed ? 'good' : 'ink'} shown>{value}</Tag>
      <Label x={x} y={TOP + 38} color={changed ? 'good' : 'muted'}>{name}</Label>
    </G>
  );
}

function Tag({ x, y, color, shown, children }: { x: number; y: number; color: keyof Palette; shown: boolean; children: ReactNode }) {
  const palette = usePalette();
  return (
    <G>
      <Rect x={x - 25} y={y - 15} width={50} height={30} rx={8} fill={palette.surface} stroke={shown ? palette[color] : palette.line} strokeWidth={2} />
      <Label x={x} y={y + 5} size={15} bold color={shown ? color : 'muted'}>{shown ? children : '?'}</Label>
    </G>
  );
}
