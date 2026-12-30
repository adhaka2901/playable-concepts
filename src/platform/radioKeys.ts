/** Touch platforms handle radio buttons themselves. The browser version is radioKeys.web.ts. */
export interface RadioKeyActions {
  select: () => void;
  move: (by: 1 | -1) => void;
}

export function radioKeyProps(_actions: RadioKeyActions): object {
  return {};
}
