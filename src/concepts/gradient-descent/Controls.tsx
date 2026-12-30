import { LEARNING_RATES } from '@/math/gradientDescent';
import { Choices } from '@/ui/Choices';
import { Stepper } from '@/ui/Stepper';

import type { ControlsProps } from '../types';
import type { Settings } from './settings';

const presets = [
  { value: 0.01, label: 'Tiny' },
  { value: 0.3, label: 'Medium' },
  { value: 0.9, label: 'Big' },
  { value: 1.1, label: 'Huge' },
];

export function Controls({ settings, onChange, disabled }: ControlsProps<Settings>) {
  const set = (learningRate: number) => onChange({ learningRate });
  return (
    <>
      <Stepper
        label="Learning rate (step size)"
        values={LEARNING_RATES}
        value={settings.learningRate}
        onChange={set}
        format={String}
        disabled={disabled}
      />
      <Choices
        label="Jump to a learning rate"
        layout="row"
        choices={presets}
        value={settings.learningRate}
        onChange={set}
        disabled={disabled}
      />
    </>
  );
}
