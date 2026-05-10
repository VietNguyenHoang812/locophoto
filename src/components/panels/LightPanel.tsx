import React from 'react';
import { View, StyleSheet } from 'react-native';
import AdjustmentSlider from '../common/AdjustmentSlider';
import { LightAdjustments } from '../../hooks/useImageAdjustments';

interface Props {
  values: LightAdjustments;
  onChange: (key: keyof LightAdjustments, value: number) => void;
}

export default function LightPanel({ values, onChange }: Props) {
  return (
    <View style={styles.container}>
      <AdjustmentSlider label="Exposure"   value={values.exposure}   min={-5}   max={5}   step={0.1} onValueChange={v => onChange('exposure', v)} />
      <AdjustmentSlider label="Contrast"   value={values.contrast}   min={-100} max={100} onValueChange={v => onChange('contrast', v)} />
      <AdjustmentSlider label="Highlights" value={values.highlights} min={-100} max={100} onValueChange={v => onChange('highlights', v)} />
      <AdjustmentSlider label="Shadows"    value={values.shadows}    min={-100} max={100} onValueChange={v => onChange('shadows', v)} />
      <AdjustmentSlider label="Whites"     value={values.whites}     min={-100} max={100} onValueChange={v => onChange('whites', v)} />
      <AdjustmentSlider label="Blacks"     value={values.blacks}     min={-100} max={100} onValueChange={v => onChange('blacks', v)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 8 },
});
