import React from 'react';
import { View, StyleSheet } from 'react-native';
import AdjustmentSlider from '../common/AdjustmentSlider';
import { ColorAdjustments } from '../../hooks/useImageAdjustments';

interface Props {
  values: ColorAdjustments;
  onChange: (key: keyof ColorAdjustments, value: number) => void;
}

export default function ColorPanel({ values, onChange }: Props) {
  return (
    <View style={styles.container}>
      <AdjustmentSlider
        label="Temp"
        value={values.temp}
        min={-100} max={100}
        onValueChange={v => onChange('temp', v)}
        trackColor={{ left: '#5b8cff', right: '#ffb347' }}
      />
      <AdjustmentSlider
        label="Tint"
        value={values.tint}
        min={-100} max={100}
        onValueChange={v => onChange('tint', v)}
        trackColor={{ left: '#4ade80', right: '#f472b6' }}
      />
      <AdjustmentSlider
        label="Vibrance"
        value={values.vibrance}
        min={-100} max={100}
        onValueChange={v => onChange('vibrance', v)}
        trackColor={{ left: '#888', right: '#f59e0b' }}
      />
      <AdjustmentSlider
        label="Saturation"
        value={values.saturation}
        min={-100} max={100}
        onValueChange={v => onChange('saturation', v)}
        trackColor={{ left: '#888', right: '#ef4444' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 8 },
});
