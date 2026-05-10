import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import AdjustmentSlider from '../common/AdjustmentSlider';
import { HSLAdjustments, HSL_CHANNEL_NAMES } from '../../hooks/useImageAdjustments';

const CHANNEL_COLORS = [
  '#ef4444', // Red
  '#f97316', // Orange
  '#eab308', // Yellow
  '#22c55e', // Green
  '#14b8a6', // Teal
  '#3b82f6', // Blue
  '#a855f7', // Purple
  '#ec4899', // Magenta
];

interface Props {
  values: HSLAdjustments;
  onChange: (type: 'hue' | 'saturation' | 'luminance', channel: number, value: number) => void;
}

export default function HSLPanel({ values, onChange }: Props) {
  const [selectedChannel, setSelectedChannel] = useState(0);

  return (
    <View style={styles.container}>
      {/* Channel selector circles */}
      <View style={styles.channelRow}>
        {HSL_CHANNEL_NAMES.map((name, i) => (
          <TouchableOpacity
            key={name}
            onPress={() => setSelectedChannel(i)}
            style={[
              styles.channelBtn,
              { borderColor: CHANNEL_COLORS[i] },
              selectedChannel === i && { backgroundColor: CHANNEL_COLORS[i] + '44' },
            ]}
          >
            <View style={[styles.channelDot, { backgroundColor: CHANNEL_COLORS[i] }]} />
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.channelName}>{HSL_CHANNEL_NAMES[selectedChannel]}</Text>

      <AdjustmentSlider
        label="Hue"
        value={values.hue[selectedChannel]}
        min={-180} max={180}
        onValueChange={v => onChange('hue', selectedChannel, v)}
        trackColor={{ left: '#ef4444', right: '#22c55e' }}
      />
      <AdjustmentSlider
        label="Saturation"
        value={values.saturation[selectedChannel]}
        min={-100} max={100}
        onValueChange={v => onChange('saturation', selectedChannel, v)}
        trackColor={{ left: '#888', right: CHANNEL_COLORS[selectedChannel] }}
      />
      <AdjustmentSlider
        label="Luminance"
        value={values.luminance[selectedChannel]}
        min={-100} max={100}
        onValueChange={v => onChange('luminance', selectedChannel, v)}
        trackColor={{ left: '#333', right: '#fff' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 8 },
  channelRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  channelBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  channelDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  channelName: {
    color: '#aaa',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 8,
  },
});
