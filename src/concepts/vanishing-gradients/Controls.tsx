import { StyleSheet, View } from 'react-native';

import { formatNumber } from '@/math/format';
import type { Activation } from '@/math/vanishing';
import { Choices } from '@/ui/Choices';
import { Stepper } from '@/ui/Stepper';

import type { ControlsProps } from '../types';
import { INPUTS, LAYER_COUNTS, type Settings } from './settings';

const activations: { value: Activation; label: string }[] = [
  { value: 'sigmoid', label: 'Sigmoid' },
  { value: 'relu', label: 'ReLU' },
];

export function Controls({ settings, onChange, disabled }: ControlsProps<Settings>) {
  return (
    <>
      <Choices
        label="Activation function"
        layout="row"
        choices={activations}
        value={settings.activation}
        onChange={(activation) => onChange({ ...settings, activation })}
        disabled={disabled}
      />
      <View style={styles.row}>
        <Stepper
          label="Layers"
          values={LAYER_COUNTS}
          value={settings.layers}
          onChange={(layers) => onChange({ ...settings, layers })}
          format={String}
          disabled={disabled}
        />
        <Stepper
          label="Neuron input"
          values={INPUTS}
          value={settings.input}
          onChange={(input) => onChange({ ...settings, input })}
          format={(value) => formatNumber(value)}
          disabled={disabled}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 } });
