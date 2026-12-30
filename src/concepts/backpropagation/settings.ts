import type { Network } from '@/math/backprop';

import { asRecord, pick } from '../types';

export interface Settings {
  w2: number;
  target: number;
}

export const X = 2;
export const W1 = 0.5;
export const SECOND_WEIGHTS = [-2, -1, 0, 1, 2, 3, 4] as const;
export const TARGETS = [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6] as const;

export const initial: Settings = { w2: 3, target: 1 };

export const network = ({ w2, target }: Settings): Network => ({ x: X, w1: W1, w2, target });

export function parse(raw: unknown): Settings | null {
  const w2 = pick(SECOND_WEIGHTS, asRecord(raw).w2);
  const target = pick(TARGETS, asRecord(raw).target);
  return w2 === undefined || target === undefined ? null : { w2, target };
}
