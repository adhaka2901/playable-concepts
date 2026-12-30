import { backpropagation } from './backpropagation';
import { gradientDescent } from './gradient-descent';
import type { Concept } from './types';
import { vanishingGradients } from './vanishing-gradients';

/** The order here is the order on the map. Add new concepts at the end. */
export const concepts: readonly Concept[] = [gradientDescent, backpropagation, vanishingGradients];

export function findConcept(id: string): Concept | undefined {
  return concepts.find((concept) => concept.id === id);
}
