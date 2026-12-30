import { formatFactor as fac, formatNumber as num } from '@/math/format';
import { MAX_STEPS, START_W, loss, outcome, run, slope, type Outcome } from '@/math/gradientDescent';

import { pythonFixed } from '../pytorch';
import { defineConcept } from '../types';
import { Controls } from './Controls';
import { Picture } from './Picture';
import { initial, parse, type Settings } from './settings';
import { Stage } from './Stage';

const endings: Record<Outcome, string> = {
  crawls: 'It crawls. The steps are so small that the ball is still far from the bottom.',
  settles: 'It settles. The steps shrink as the slope flattens, until the ball rests at the bottom.',
  overshoots: 'It overshoots, then settles. Each step crosses the bottom but lands a little lower.',
  bounces: 'It bounces forever. Each step lands at the same height on the other side.',
  escapes: 'It flies off. Each step lands higher than the one before, so the next is even bigger.',
};

function caption({ learningRate }: Settings, tick: number): string {
  const path = run(learningRate);
  if (tick >= path.length - 1) return endings[outcome(path)];
  const w = path[tick] ?? 0;
  const next = path[tick + 1] ?? 0;
  if (Math.abs(w) < 1e-9) return 'The ball is at the bottom. The slope is 0, so there is nowhere better to go.';
  const uphill = w > 0 ? 'right' : 'left';
  const move = w > 0 ? 'left' : 'right';
  const far = w * next < 0 ? ' That is far enough to cross the bottom.' : '';
  return `Uphill is to the ${uphill}, so the ball steps ${move}, from ${num(w)} to ${num(next)}.${far}`;
}

/** The step the Rule screen explains: the next one, or the last one if the run is over. */
function shownStep(path: number[], tick: number) {
  const from = Math.min(tick, path.length - 2);
  return { from, w: path[from] ?? 0, next: path[from + 1] ?? 0 };
}

export const gradientDescent = defineConcept<Settings>({
  id: 'gradient-descent',
  title: 'Gradient descent',
  tagline: 'Find the lowest point by always stepping downhill.',
  buildsOn: [],
  Picture,
  problem: [
    'A new network guesses badly, because the numbers inside it start out random.',
    'We can measure how wrong it is, but trying every possible number would take forever.',
    'We need a way to get a little better each time, using only what we can tell from where we are now.',
  ],
  words: [
    { term: 'Weight', meaning: 'A number inside the network that can change. Learning means changing the weights.' },
    { term: 'Loss', meaning: 'One number that says how wrong the network is. Lower is better.' },
    { term: 'Slope', meaning: 'How steeply the loss goes up or down right where you are. Its proper name is the gradient.' },
    { term: 'Learning rate', meaning: 'How big a step to take each time.' },
  ],
  predict: {
    question: 'A ball sits on the side of a bowl, and the bottom is the best answer. You set the step size very high, to 1.1. What will the ball do?',
    options: [
      { id: 'faster', label: 'Reach the bottom sooner, because the steps are bigger' },
      { id: 'escapes', label: 'Jump over the bottom and land higher each time' },
      { id: 'halfway', label: 'Stop halfway down' },
    ],
    correct: 'escapes',
    explanation: 'Bigger steps are not always faster. At 1.1 each step crosses the bottom and lands higher on the other side.',
    isTestedBy: ({ learningRate }) => learningRate === initial.learningRate,
  },
  play: {
    initial,
    parse,
    ticks: ({ learningRate }) => run(learningRate).length - 1,
    msPerTick: 900,
    Stage,
    Controls,
    caption,
    readouts: ({ learningRate }, tick) => {
      const path = run(learningRate);
      const w = path[tick] ?? 0;
      return [
        { label: 'Step', value: `${tick} of ${path.length - 1}` },
        { label: 'Weight w', value: num(w) },
        { label: 'Slope', value: num(slope(w)), color: 'correction' },
        { label: 'Loss', value: num(loss(w)) },
      ];
    },
    assumptions: () =>
      `One weight only, a loss of w × w, and a start at w = ${START_W}. A run is at most ${MAX_STEPS} steps. The straight line touching the curve shows the slope, and the arrow shows the last step.`,
    tryNext: 'Try Tiny to see it crawl, Medium to see it settle, and Big to see it overshoot.',
  },
  rule: ({ learningRate }, tick) => {
    const { from, w, next } = shownStep(run(learningRate), tick);
    const steep = slope(w);
    return {
      intro: `Here is step ${from + 1} of your run, with a learning rate of ${learningRate}.`,
      lines: [
        { say: 'Measure the slope where the ball is.', symbols: 'slope = 2 × w', numbers: `2 × ${fac(w)} = ${num(steep)}` },
        {
          say: 'Turn it into a step.',
          symbols: 'step = learning rate × slope',
          numbers: `${learningRate} × ${fac(steep)} = ${num(learningRate * steep)}`,
        },
        {
          say: 'Move the other way. The slope points uphill, so we subtract.',
          symbols: 'new w = w \u2212 step',
          numbers: `${num(w)} \u2212 ${fac(learningRate * steep)} = ${num(next)}`,
        },
      ],
      takeaway: 'The slope is 2 × w only because this curve is w × w. The other two lines work for any curve.',
    };
  },
  code: ({ learningRate }) => {
    const path = run(learningRate);
    const w = path[path.length - 1] ?? 0;
    return {
      source: `import torch

w = torch.tensor(${START_W.toFixed(1)}, requires_grad=True)
learning_rate = ${learningRate}

for step in range(${path.length - 1}):
    loss = w ** 2
    loss.backward()  # w.grad = the slope
    with torch.no_grad():
        w -= learning_rate * w.grad
    w.grad.zero_()   # clear for next time

print(f"w = {w.item():.2f}")
print(f"loss = {(w ** 2).item():.2f}")`,
      prints: `w = ${pythonFixed(w)}\nloss = ${pythonFixed(loss(w))}`,
    };
  },
  review: {
    question: 'Your loss jumps up and down and keeps getting bigger. What should you try first?',
    options: [
      { id: 'longer', label: 'Train for more steps' },
      { id: 'lower', label: 'Lower the learning rate' },
      { id: 'raise', label: 'Raise the learning rate' },
    ],
    correct: 'lower',
    explanation: 'A growing, jumping loss means each step crosses the bottom and lands higher. Smaller steps stop that. More steps, or bigger ones, only make it worse.',
  },
});
