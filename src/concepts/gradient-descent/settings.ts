import { LEARNING_RATES } from '@/math/gradientDescent';

import { asRecord, pick } from '../types';

export interface Settings {
  learningRate: number;
}

export const initial: Settings = { learningRate: 1.1 };

export function parse(raw: unknown): Settings | null {
  const learningRate = pick(LEARNING_RATES, asRecord(raw).learningRate);
  return learningRate === undefined ? null : { learningRate };
}
