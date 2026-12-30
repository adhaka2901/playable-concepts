/**
 * Colours carry meaning and keep it on every screen:
 * forward = numbers moving forward, correction = the signal coming back,
 * sun = progress and the main button, good = lowest loss or a right answer.
 */
export interface Palette {
  ground: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
  sun: string;
  onSun: string;
  forward: string;
  correction: string;
  good: string;
}

export const light: Palette = {
  ground: '#E2ECEB',
  surface: '#FFFFFF',
  ink: '#10313B',
  muted: '#45616B',
  line: '#A9BFC2',
  sun: '#FFC629',
  onSun: '#10313B',
  forward: '#1D55C4',
  correction: '#C4186A',
  good: '#1A7041',
};

export const dark: Palette = {
  ground: '#0E232A',
  surface: '#18343D',
  ink: '#EAF4F3',
  muted: '#A9C1C7',
  line: '#456570',
  sun: '#FFC629',
  onSun: '#10313B',
  forward: '#8FB8FF',
  correction: '#FF8AB9',
  good: '#7ADDA7',
};
