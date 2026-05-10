import React from 'react';
import { View, StyleSheet } from 'react-native';
import AdjustmentSlider from '../common/AdjustmentSlider';
import { EffectAdjustments } from '../../hooks/useImageAdjustments';

interface Props {
  values: EffectAdjustments;
  onChange: (key: keyof EffectAdjustments, value: number) => void;
}

export default function EffectsPanel({ values, onChange }: Props) {
  return (
    <View style={styles.container}>
      <AdjustmentSlider label="Texture"  value={values.texture}  min={-100} max={100} onValueChange={v => onChange('texture', v)} />
      <AdjustmentSlider label="Clarity"  value={values.clarity}  min={-100} max={100} onValueChange={v => onChange('clarity', v)} />
      <AdjustmentSlider label="Dehaze"   value={values.dehaze}   min={-100} max={100} onValueChange={v => onChange('dehaze', v)} />
      <AdjustmentSlider label="Vignette" value={values.vignette} min={-100} max={100} onValueChange={v => onChange('vignette', v)} />
      <AdjustmentSlider label="Grain"    value={values.grain}    min={0}    max={100} onValueChange={v => onChange('grain', v)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 8 },
});
