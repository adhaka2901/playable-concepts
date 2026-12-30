import { StyleSheet, View } from 'react-native';

import { formatNumber } from '@/math/format';
import { Stepper } from '@/ui/Stepper';

import type { ControlsProps } from '../types';
import { SECOND_WEIGHTS, TARGETS, type Settings } from './settings';

export function Controls({ settings, onChange, disabled }: ControlsProps<Settings>) {
  return (
    <View style={styles.row}>
      <Stepper
        label="Second weight"
        values={SECOND_WEIGHTS}
        value={settings.w2}
        onChange={(w2) => onChange({ ...settings, w2 })}
        format={(value) => formatNumber(value)}
        disabled={disabled}
      />
      <Stepper
        label="Right answer"
        values={TARGETS}
        value={settings.target}
        onChange={(target) => onChange({ ...settings, target })}
        format={(value) => formatNumber(value)}
        disabled={disabled}
      />
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 } });
