import type { RadioKeyActions } from './radioKeys';

/** React Native Web only sends Space to buttons, so radios get Space and arrow keys here. */
export function radioKeyProps({ select, move }: RadioKeyActions): object {
  const moveFocus = (from: HTMLElement, by: 1 | -1) => {
    const radios = [...(from.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]') ?? [])];
    radios[(radios.indexOf(from) + by + radios.length) % radios.length]?.focus();
    move(by);
  };
  return {
    onKeyDown: (event: { key: string; currentTarget: HTMLElement; preventDefault: () => void }) => {
      if (event.key === ' ') select();
      else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') moveFocus(event.currentTarget, 1);
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') moveFocus(event.currentTarget, -1);
      else return;
      event.preventDefault();
    },
  };
}
