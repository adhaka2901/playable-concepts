/** Prints a number the way Python's f"{x:.2f}" does, including "-0.00". */
export function pythonFixed(value: number, decimals = 2): string {
  const text = value.toFixed(decimals);
  return Object.is(value, -0) ? `-${text}` : text;
}
