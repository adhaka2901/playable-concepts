import { backward, forward, update, type Network } from '@/math/backprop';
import { finiteDifference } from './finiteDifference';

const start: Network = { x: 2, w1: 0.5, w2: 3, target: 1 };

describe('backpropagation', () => {
  it('runs forward', () => {
    expect(forward(start)).toEqual({ h: 1, y: 3, error: 2, loss: 4 });
  });

  it('runs backward', () => {
    expect(backward(start)).toEqual({ dy: 4, dw2: 4, dh: 12, dw1: 24 });
  });

  const nets: Network[] = [
    start,
    { x: 2, w1: 0.5, w2: -2, target: 5 },
    { x: 2, w1: 0.5, w2: 0, target: -3 },
    { x: -1.5, w1: 0.8, w2: 1.7, target: 0.4 },
  ];
  it.each(nets)('gradients match finite differences for %j', (net) => {
    const g = backward(net);
    const lossWith = (key: 'w1' | 'w2') => (v: number) => forward({ ...net, [key]: v }).loss;
    expect(g.dw1).toBeCloseTo(finiteDifference(lossWith('w1'), net.w1), 5);
    expect(g.dw2).toBeCloseTo(finiteDifference(lossWith('w2'), net.w2), 5);
    const { h, y } = forward(net);
    expect(g.dh).toBeCloseTo(finiteDifference((v) => (v * net.w2 - net.target) ** 2, h), 5);
    expect(g.dy).toBeCloseTo(finiteDifference((v) => (v - net.target) ** 2, y), 5);
  });

  it('one update lowers the loss', () => {
    const after = update(start);
    expect(after.w1).toBeCloseTo(0.26, 12);
    expect(after.w2).toBeCloseTo(2.96, 12);
    expect(forward(after).loss).toBeLessThan(forward(start).loss);
  });

  it('a second weight of 0 lets no correction through to the first weight', () => {
    expect(backward({ ...start, w2: 0 }).dw1).toBeCloseTo(0, 12);
  });
});
