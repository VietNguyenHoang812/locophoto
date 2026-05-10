import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onValueChange: (v: number) => void;
  trackColor?: { left: string; right: string };
}

export default function AdjustmentSlider({
  label,
  value,
  min,
  max,
  step = 1,
  onValueChange,
  trackColor,
}: Props) {
  const displayValue = Number.isInteger(step) ? Math.round(value) : value.toFixed(1);
  const sign = value > 0 ? '+' : '';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>
          {value === 0 ? '0' : `${sign}${displayValue}`}
        </Text>
      </View>
      <Slider
        style={styles.slider}
        value={value}
        minimumValue={min}
        maximumValue={max}
        step={step}
        onValueChange={onValueChange}
        minimumTrackTintColor={trackColor?.left ?? '#aaa'}
        maximumTrackTintColor={trackColor?.right ?? '#555'}
        thumbTintColor="#fff"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 4,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  label: {
    color: '#ccc',
    fontSize: 13,
    fontWeight: '400',
  },
  value: {
    color: '#ccc',
    fontSize: 13,
    fontWeight: '300',
    minWidth: 36,
    textAlign: 'right',
  },
  slider: {
    height: 32,
    width: '100%',
  },
});
