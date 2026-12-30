import {
  LEARNING_RATES, MAX_STEPS, START_W, VIEW_LIMIT, descend, loss, outcome, run, slope,
} from '@/math/gradientDescent';
import { finiteDifference } from './finiteDifference';

describe('gradient descent', () => {
  it.each([-4, -1.5, 0, 0.3, 3, 5])('slope at w=%p matches a finite difference', (w) => {
    expect(slope(w)).toBeCloseTo(finiteDifference(loss, w), 6);
  });

  it('takes one step the way the rule says', () => {
    expect(descend(3, 0.1)).toBeCloseTo(3 - 0.1 * 6, 12);
    expect(descend(3, 1.1)).toBeCloseTo(-3.6, 12);
  });

  it('matches the closed form w·(1 − 2·lr)^n', () => {
    for (const lr of LEARNING_RATES) {
      run(lr).forEach((w, n) => expect(w).toBeCloseTo(START_W * (1 - 2 * lr) ** n, 9));
    }
  });

  it.each([
    [0.01, 'crawls'], [0.05, 'crawls'], [0.1, 'settles'], [0.3, 'settles'], [0.5, 'settles'],
    [0.6, 'overshoots'], [0.9, 'overshoots'], [1, 'bounces'], [1.1, 'escapes'],
  ])('learning rate %p %s', (lr, expected) => {
    expect(outcome(run(lr))).toBe(expected);
  });

  it('stops when the ball leaves the picture, otherwise uses every step', () => {
    const escaped = run(1.1);
    expect(Math.abs(escaped[escaped.length - 1]!)).toBeGreaterThan(VIEW_LIMIT);
    expect(escaped.slice(0, -1).every((w) => Math.abs(w) <= VIEW_LIMIT)).toBe(true);
    expect(run(0.3)).toHaveLength(MAX_STEPS + 1);
  });
});
