import { LEARNING_RATE, backward, forward, update } from '@/math/backprop';
import { formatFactor as fac, formatNumber as num } from '@/math/format';

import { pythonFixed } from '../pytorch';
import { defineConcept } from '../types';
import { Controls } from './Controls';
import { Picture } from './Picture';
import { W1, X, initial, network, parse, type Settings } from './settings';
import { Stage } from './Stage';

const TICKS = 8;

function caption(settings: Settings, tick: number): string {
  const net = network(settings);
  const { h, y, error, loss } = forward(net);
  const { dy, dw2, dh, dw1 } = backward(net);
  const after = update(net);
  switch (tick) {
    case 0:
      return `The input is ${num(net.x)}. Nothing else is known yet.`;
    case 1:
      return `Input × weight 1: ${num(net.x)} × ${fac(net.w1)} = ${num(h)}.`;
    case 2:
      return `Hidden × weight 2: ${num(h)} × ${fac(net.w2)} = ${num(y)}. That is the network’s guess.`;
    case 3:
      return error === 0
        ? 'The guess equals the right answer, so the loss is 0 and there is nothing to correct.'
        : `The right answer is ${num(net.target)}, so the guess is off by ${num(error)}. Squared, that gives a loss of ${num(loss)}.`;
    case 4:
      return `Now go back. The output’s correction is 2 × the miss: 2 × ${fac(error)} = ${num(dy)}.`;
    case 5:
      return `Weight 2 was multiplied by the hidden number, so its correction is ${num(dy)} × ${fac(h)} = ${num(dw2)}.`;
    case 6:
      return `To go further back, pass through weight 2: ${num(dy)} × ${fac(net.w2)} = ${num(dh)}.`;
    case 7:
      return `Weight 1 was multiplied by the input, so its correction is ${num(dh)} × ${fac(net.x)} = ${num(dw1)}.`;
    default:
      return `Both weights take one small gradient descent step. The loss goes from ${num(loss)} to ${num(forward(after).loss)}.`;
  }
}

export const backpropagation = defineConcept<Settings>({
  id: 'backpropagation',
  title: 'Backpropagation',
  tagline: 'Send the mistake backward to find each weight’s share of the blame.',
  buildsOn: [{ id: 'gradient-descent', how: 'finds the slope for every weight, which gradient descent then uses' }],
  Picture,
  problem: [
    'Gradient descent needs to know which way to nudge every weight.',
    'A weight near the start only affects the answer through everything after it, so its share of the blame is hard to see.',
    'Testing the weights one at a time would be far too slow, because real networks have millions of them.',
  ],
  words: [
    { term: 'Neuron', meaning: 'A spot in the network that holds a number. Here they are the circles.' },
    { term: 'Forward pass', meaning: 'Numbers move from the input to the guess.' },
    { term: 'Correction', meaning: 'How much the loss would change if you nudged a number up a little. Its proper name is the gradient.' },
    { term: 'Backward pass', meaning: 'Corrections move from the loss back to each weight.' },
  ],
  predict: {
    question: 'A tiny network has two weights in a row. It guesses 3, but the right answer is 1. Which weight finds out its correction first?',
    options: [
      { id: 'first', label: 'Weight 1, next to the input' },
      { id: 'same', label: 'Both at the same moment' },
      { id: 'last', label: 'Weight 2, next to the output' },
    ],
    correct: 'last',
    explanation: 'The mistake is only known at the end, so the correction starts there. It reaches weight 2 first and passes through it to get to weight 1.',
    isTestedBy: ({ w2, target }) => w2 === initial.w2 && target === initial.target,
  },
  play: {
    initial,
    parse,
    ticks: () => TICKS,
    msPerTick: 2400,
    Stage,
    Controls,
    caption,
    readouts: (settings, tick) => {
      const net = network(settings);
      const { y, loss } = forward(net);
      const { dw1, dw2 } = backward(net);
      const newLoss = forward(update(net)).loss;
      return [
        { label: 'Guess', value: tick >= 2 ? num(y) : '?', color: 'forward' },
        { label: tick >= 8 ? 'New loss' : 'Loss', value: tick >= 8 ? num(newLoss) : tick >= 3 ? num(loss) : '?' },
        { label: 'Weight 1 correction', value: tick >= 7 ? num(dw1) : '?', color: 'correction' },
        { label: 'Weight 2 correction', value: tick >= 5 ? num(dw2) : '?', color: 'correction' },
      ];
    },
    assumptions: () =>
      `The input is ${X}, weight 1 starts at ${W1}, and the learning rate is ${LEARNING_RATE}. Real networks also add a bias and an activation function, left out here to keep the numbers small.`,
    tryNext: 'Set the second weight to 0 and watch weight 1: no correction can get through. Then make the right answer bigger than the guess and see the signs flip.',
  },
  rule: (settings) => {
    const net = network(settings);
    const { h, y, error } = forward(net);
    const { dy, dw2, dh, dw1 } = backward(net);
    return {
      intro: `Your network guessed ${num(y)} and the right answer was ${num(net.target)}. Each line uses the result of an earlier one.`,
      lines: [
        { say: 'Start at the output: twice the miss.', symbols: 'output correction = 2 × (guess \u2212 answer)', numbers: `2 × ${fac(error)} = ${num(dy)}` },
        { say: 'For weight 2, multiply by the number that went into it.', symbols: 'weight 2 correction = output correction × hidden', numbers: `${num(dy)} × ${fac(h)} = ${num(dw2)}` },
        { say: 'To step back past weight 2, multiply by weight 2.', symbols: 'hidden correction = output correction × weight 2', numbers: `${num(dy)} × ${fac(net.w2)} = ${num(dh)}` },
        { say: 'For weight 1, multiply by the number that went into it.', symbols: 'weight 1 correction = hidden correction × input', numbers: `${num(dh)} × ${fac(net.x)} = ${num(dw1)}` },
      ],
      takeaway: 'Multiplying these steps together is called the chain rule. One trip back gives the correction for every weight.',
    };
  },
  code: (settings) => {
    const net = network(settings);
    const { loss } = forward(net);
    const { dw1, dw2 } = backward(net);
    return {
      source: `import torch

x, target = ${X.toFixed(1)}, ${settings.target.toFixed(1)}
w1 = torch.tensor(${W1.toFixed(1)}, requires_grad=True)
w2 = torch.tensor(${settings.w2.toFixed(1)}, requires_grad=True)

hidden = x * w1       # forward
guess = hidden * w2
loss = (guess - target) ** 2

loss.backward()       # backward, in one go

print(f"loss = {loss.item():.2f}")
print(f"w2 correction = {w2.grad:.2f}")
print(f"w1 correction = {w1.grad:.2f}")`,
      prints: `loss = ${pythonFixed(loss)}\nw2 correction = ${pythonFixed(dw2)}\nw1 correction = ${pythonFixed(dw1)}`,
    };
  },
  review: {
    question: 'Why does backpropagation start at the loss and work backward?',
    options: [
      { id: 'chain', label: 'Each correction is worked out from the one just after it' },
      { id: 'last-only', label: 'Only the last weights matter' },
      { id: 'already', label: 'The forward pass already corrected the first weights' },
    ],
    correct: 'chain',
    explanation: 'The mistake is only known at the end. Each earlier correction reuses the later one and multiplies it once more, so one trip back covers every weight.',
  },
});
