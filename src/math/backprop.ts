/**
 * The smallest network that still has a "first" and a "last" weight:
 *
 *   input x --(w1)--> hidden h --(w2)--> output y --> loss = (y - target)²
 */
export interface Network {
  x: number;
  w1: number;
  w2: number;
  target: number;
}

export interface ForwardPass {
  h: number;
  y: number;
  error: number;
  loss: number;
}

export interface BackwardPass {
  /** Correction for the output. */
  dy: number;
  /** Correction for the second weight. */
  dw2: number;
  /** Correction for the hidden number, which carries on to the first weight. */
  dh: number;
  /** Correction for the first weight. */
  dw1: number;
}

export const LEARNING_RATE = 0.01;

export function forward({ x, w1, w2, target }: Network): ForwardPass {
  const h = x * w1;
  const y = h * w2;
  const error = y - target;
  return { h, y, error, loss: error * error };
}

export function backward(net: Network): BackwardPass {
  const { h, error } = forward(net);
  const dy = 2 * error;
  return { dy, dw2: dy * h, dh: dy * net.w2, dw1: dy * net.w2 * net.x };
}

export function update(net: Network, learningRate = LEARNING_RATE): Network {
  const { dw1, dw2 } = backward(net);
  return { ...net, w1: net.w1 - learningRate * dw1, w2: net.w2 - learningRate * dw2 };
}
