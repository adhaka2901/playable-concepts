import { formatPercent } from '@/math/format';
import {
  activate, activationSlope, correctionLeft, layerFactor, relu, sigmoid, sigmoidSlope,
} from '@/math/vanishing';
import { finiteDifference } from './finiteDifference';

describe('vanishing gradients', () => {
  it('sigmoid, input 0, weight 1, 5 layers: 25%, 6.25%, 1.56%, 0.39%, 0.10%', () => {
    const left = correctionLeft('sigmoid', 5, 0);
    expect(left).toEqual([0.25, 0.0625, 0.015625, 0.00390625, 0.0009765625]);
    expect(left.map(formatPercent)).toEqual(['25%', '6.25%', '1.56%', '0.39%', '0.10%']);
  });

  it('ReLU keeps 100% at every layer when on', () => {
    for (const z of [0.5, 1, 4]) {
      expect(correctionLeft('relu', 5, z).map(formatPercent)).toEqual(Array(5).fill('100%'));
    }
  });

  it('ReLU keeps 0% at every layer when off, and counts 0 as off', () => {
    for (const z of [0, -0.5, -4]) {
      expect(correctionLeft('relu', 5, z).map(formatPercent)).toEqual(Array(5).fill('0%'));
    }
  });

  it.each([-4, -1, 0, 0.5, 3])('sigmoid slope at %p matches a finite difference', (z) => {
    expect(activationSlope('sigmoid', z)).toBeCloseTo(finiteDifference(sigmoid, z), 7);
  });

  it.each([-4, -1, 0.5, 3])('ReLU slope at %p matches a finite difference', (z) => {
    expect(activationSlope('relu', z)).toBeCloseTo(finiteDifference(relu, z), 7);
  });

  it('sigmoid never passes back more than a quarter', () => {
    for (let z = -6; z <= 6; z += 0.1) expect(sigmoidSlope(z)).toBeLessThanOrEqual(0.25);
  });

  it('the product matches a finite difference through a real chain of layers', () => {
    // The bias of each layer is chosen so that its neuron input is exactly z.
    const z = 0.7;
    const layers = 4;
    const bias = z - activate('sigmoid', z);
    const chain = (first: number) => {
      let signal = first;
      for (let i = 0; i < layers; i += 1) signal = sigmoid(i === 0 ? signal : signal + bias);
      return signal;
    };
    expect(correctionLeft('sigmoid', layers, z)[layers - 1]).toBeCloseTo(finiteDifference(chain, z), 7);
  });

  it('multiplies by the weight too', () => {
    expect(layerFactor('sigmoid', 0, 4)).toBe(1);
  });

  it('never rounds a tiny amount down to zero', () => {
    expect(formatPercent(1e-7)).toBe('<0.01%');
    expect(formatPercent(1)).toBe('100%');
  });
});
