/** Central difference: nudge the input both ways and see how much the output moves. */
export function finiteDifference(f: (x: number) => number, x: number, nudge = 1e-5): number {
  return (f(x + nudge) - f(x - nudge)) / (2 * nudge);
}
