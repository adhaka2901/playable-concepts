/** One bowl-shaped curve: loss = w². The lowest point is at w = 0. */
export const START_W = 3;
export const MAX_STEPS = 12;
/** The drawing shows w from -VIEW_LIMIT to +VIEW_LIMIT. A run ends once the ball leaves it. */
export const VIEW_LIMIT = 5;

export const LEARNING_RATES = [
  0.01, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1,
] as const;

export function loss(w: number): number {
  'worklet';
  return w * w;
}

/** How steep the curve is at w. For w² this is 2w. */
export function slope(w: number): number {
  'worklet';
  return 2 * w;
}

export function descend(w: number, learningRate: number): number {
  return w - learningRate * slope(w);
}

/** Every position the ball visits, starting position first. */
export function run(learningRate: number, start = START_W, maxSteps = MAX_STEPS): number[] {
  const path = [start];
  let w = start;
  for (let i = 0; i < maxSteps; i += 1) {
    w = descend(w, learningRate);
    path.push(w);
    if (Math.abs(w) > VIEW_LIMIT) break;
  }
  return path;
}

export type Outcome = 'crawls' | 'settles' | 'overshoots' | 'bounces' | 'escapes';

/** Settled means the loss has fallen below 1% of where it started. */
const SETTLED_FRACTION = 0.01;

export function outcome(path: readonly number[]): Outcome {
  const first = path[0] ?? 0;
  const last = path[path.length - 1] ?? 0;
  if (Math.abs(last) > Math.abs(first) + 1e-9) return 'escapes';
  const crossed = path.some((w) => w * first < 0 && Math.abs(w) > 1e-6);
  if (loss(last) < SETTLED_FRACTION * loss(first)) return crossed ? 'overshoots' : 'settles';
  return crossed ? 'bounces' : 'crawls';
}
