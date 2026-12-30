import { formatNumber as num, formatPercent } from '@/math/format';
import { activationSlope, correctionLeft, type Activation } from '@/math/vanishing';

import { pythonFixed } from '../pytorch';
import { defineConcept } from '../types';
import { Controls } from './Controls';
import { Picture } from './Picture';
import { initial, parse, type Settings } from './settings';
import { Stage } from './Stage';

const names: Record<Activation, string> = { sigmoid: 'Sigmoid', relu: 'ReLU' };

const shareAt = ({ activation, layers, input }: Settings, tick: number) =>
  tick === 0 ? 1 : (correctionLeft(activation, layers, input)[tick - 1] ?? 0);

/** Slopes need more digits than other numbers: sigmoid at input 3 is 0.0452. */
const slopeText = (slope: number) => num(slope, 4);

function caption(settings: Settings, tick: number): string {
  const { activation, layers, input } = settings;
  const slope = activationSlope(activation, input);
  const plural = layers === 1 ? '1 layer' : `${layers} layers`;
  if (tick === 0) return 'The correction leaves the loss at full size, 100%.';
  if (tick >= layers) {
    if (activation === 'relu') {
      return slope === 1
        ? `ReLU is on, so after ${plural} the correction is still 100%. Layer 1 can learn.`
        : `ReLU is off, so 0% gets through. With an input of ${num(input)}, these neurons learn nothing.`;
    }
    return `After ${plural}, layer 1 gets ${formatPercent(shareAt(settings, layers))} of the correction, so it ${shareAt(settings, layers) < 0.05 ? 'barely learns' : 'still learns a little'}.`;
  }
  return `Layer ${layers - tick + 1} keeps ${formatPercent(slope)} of what reached it: ${formatPercent(shareAt(settings, tick - 1))} becomes ${formatPercent(shareAt(settings, tick))}.`;
}

export const vanishingGradients = defineConcept<Settings>({
  id: 'vanishing-gradients',
  title: 'Vanishing gradients',
  tagline: 'Watch a correction fade before it reaches the first layer.',
  buildsOn: [{ id: 'backpropagation', how: 'follows the correction back through many layers, not just two' }],
  Picture,
  problem: [
    'For years, networks with many layers learned very badly.',
    'The last layers improved, but the first layers hardly changed.',
    'The correction was fading away before it got back to them.',
  ],
  words: [
    { term: 'Layer', meaning: 'One stage of a network. Numbers go through the layers in order.' },
    { term: 'Neuron input', meaning: 'The number that arrives at a neuron, before the neuron does anything to it.' },
    { term: 'Activation function', meaning: 'A small rule each neuron applies to its input before passing it on.' },
    { term: 'Sigmoid', meaning: 'An activation function that squeezes any number to somewhere between 0 and 1.' },
    { term: 'ReLU', meaning: 'An activation function that lets positive numbers through unchanged (on) and turns the rest into 0 (off).' },
  ],
  predict: {
    question: 'A correction starts at 100% and goes back through 5 sigmoid layers. Each layer keeps a quarter of what reaches it. How much is left at layer 1?',
    options: [
      { id: 'twenty', label: 'About 20%' },
      { id: 'five', label: 'About 5%' },
      { id: 'tenth', label: 'About 0.1%' },
    ],
    correct: 'tenth',
    explanation: 'Each layer takes a quarter of what is left, not a quarter of the start. Five quarters multiplied together leave 0.10%.',
    isTestedBy: ({ activation, layers, input }) =>
      activation === initial.activation && layers === initial.layers && input === initial.input,
  },
  play: {
    initial,
    parse,
    ticks: ({ layers }) => layers,
    msPerTick: 1600,
    Stage,
    Controls,
    caption,
    readouts: (settings, tick) => [
      { label: 'Layers passed', value: `${tick} of ${settings.layers}` },
      { label: 'Correction left', value: formatPercent(shareAt(settings, tick)), color: 'correction' },
      { label: 'Each layer keeps', value: formatPercent(activationSlope(settings.activation, settings.input)) },
    ],
    assumptions: ({ input }) =>
      `We assume every weight is 1 and every neuron gets the same input, now ${num(input)}. In a real network both vary, so the fading is less even. ReLU counts as off at exactly 0.`,
    tryNext: 'Switch to ReLU at input 0, then raise the input to 0.5 and play again. Then go back to Sigmoid and move the input away from 0.',
  },
  rule: (settings, tick) => {
    const { activation, layers, input } = settings;
    const slope = activationSlope(activation, input);
    const passed = Math.max(1, tick);
    const after = passed === 1 ? '1 layer' : `${passed} layers`;
    const factors = Array<string>(passed).fill(slopeText(slope)).join(' × ');
    return {
      intro: `You used ${names[activation]} with ${layers === 1 ? '1 layer' : `${layers} layers`} and a neuron input of ${num(input)}.`,
      lines: [
        activation === 'sigmoid'
          ? {
              say: 'Find how steep sigmoid is at this input. It is never steeper than 0.25.',
              symbols: 'slope = s × (1 \u2212 s), where s = sigmoid(input)',
              numbers: `s = ${num(1 / (1 + Math.exp(-input)), 4)}, slope = ${slopeText(slope)}`,
            }
          : {
              say: 'Find how steep ReLU is at this input: 1 when on, 0 when off.',
              symbols: 'slope = 1 if input > 0, otherwise 0',
              numbers: `input = ${num(input)}, slope = ${slopeText(slope)}`,
            },
        {
          say: 'One layer multiplies the correction by its slope and its weight.',
          symbols: 'share kept = slope × weight',
          numbers: `${slopeText(slope)} × 1 = ${slopeText(slope)}, or ${formatPercent(slope)}`,
        },
        {
          say: `Do that once for every layer passed. You have passed ${after}.`,
          symbols: 'what is left = share kept, multiplied once per layer',
          numbers: `${factors} = ${formatPercent(shareAt(settings, passed))}`,
        },
      ],
      takeaway: 'Multiplying by a number below 1 again and again gets close to 0 fast. A share of exactly 1 can go on forever, which is why ReLU helped deep networks learn.',
    };
  },
  code: (settings) => {
    const { activation, layers, input } = settings;
    const left = correctionLeft(activation, layers, input);
    return {
      source: `import torch

layers, z = ${layers}, ${input.toFixed(1)}
activate = torch.${activation}
bias = z - activate(torch.tensor(z))

x = torch.tensor(z, requires_grad=True)
inputs = []
for _ in range(layers):
    x.retain_grad()  # keep its correction
    inputs.append(x)
    # weight 1, and bias holds input at z
    x = 1.0 * activate(x) + bias

x.backward()         # starts at 100%
for n in range(layers, 0, -1):
    left = inputs[n - 1].grad
    print(f"layer {n}: {left:.2%}")`,
      prints: left.map((share, i) => `layer ${layers - i}: ${pythonFixed(share * 100)}%`).join('\n'),
    };
  },
  review: {
    question: 'The first layers of a deep sigmoid network hardly learn. Which change helps most?',
    options: [
      { id: 'relu', label: 'Switch to ReLU, and keep the neurons on' },
      { id: 'deeper', label: 'Add more sigmoid layers' },
      { id: 'inputs', label: 'Push the neuron inputs further from 0' },
    ],
    correct: 'relu',
    explanation: 'A ReLU neuron that is on passes the whole correction back. More sigmoid layers multiply by a small number more often, and inputs far from 0 make sigmoid’s slope even smaller.',
  },
});
