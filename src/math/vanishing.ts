export type Activation = 'sigmoid' | 'relu';

export function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

export function sigmoidSlope(z: number): number {
  const s = sigmoid(z);
  return s * (1 - s);
}

export function relu(z: number): number {
  return Math.max(0, z);
}

/** At exactly 0 ReLU has a corner. PyTorch calls that "off" (slope 0), and so do we. */
export function reluSlope(z: number): number {
  return z > 0 ? 1 : 0;
}

export function activate(kind: Activation, z: number): number {
  return kind === 'sigmoid' ? sigmoid(z) : relu(z);
}

export function activationSlope(kind: Activation, z: number): number {
  return kind === 'sigmoid' ? sigmoidSlope(z) : reluSlope(z);
}

/** What one layer multiplies the correction by on the way back. */
export function layerFactor(kind: Activation, z: number, weight = 1): number {
  return activationSlope(kind, z) * weight;
}

/**
 * Share of the correction left after each layer, in the order it travels:
 * index 0 is the layer nearest the loss, the last entry is layer 1.
 * Assumes every neuron has the same input z and every weight is the same.
 */
export function correctionLeft(
  kind: Activation,
  layers: number,
  z: number,
  weight = 1,
): number[] {
  const factor = layerFactor(kind, z, weight);
  return Array.from({ length: layers }, (_, i) => factor ** (i + 1));
}
