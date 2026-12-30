import type { Activation } from '@/math/vanishing';

import { asRecord, pick } from '../types';

export interface Settings {
  activation: Activation;
  layers: number;
  input: number;
}

export const ACTIVATIONS: readonly Activation[] = ['sigmoid', 'relu'];
export const LAYER_COUNTS = [1, 2, 3, 4, 5, 6, 7] as const;
export const INPUTS = [-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5, 3] as const;

export const initial: Settings = { activation: 'sigmoid', layers: 5, input: 0 };

export function parse(raw: unknown): Settings | null {
  const saved = asRecord(raw);
  const activation = pick(ACTIVATIONS, saved.activation);
  const layers = pick(LAYER_COUNTS, saved.layers);
  const input = pick(INPUTS, saved.input);
  return activation === undefined || layers === undefined || input === undefined
    ? null
    : { activation, layers, input };
}
