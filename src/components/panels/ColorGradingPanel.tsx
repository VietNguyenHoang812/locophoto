import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ColorWheel from '../common/ColorWheel';
import AdjustmentSlider from '../common/AdjustmentSlider';
import { ColorGradingAdjustments } from '../../hooks/useImageAdjustments';

type Region = 'shadows' | 'midtones' | 'highlights';

const REGION_ICONS: Record<Region, string> = {
  shadows: '●',
  midtones: '◉',
  highlights: '○',
};

interface Props {
  values: ColorGradingAdjustments;
  onChange: (region: Region, key: 'hue' | 'sat' | 'lum', value: number) => void;
}

export default function ColorGradingPanel({ values, onChange }: Props) {
  const [region, setRegion] = useState<Region>('highlights');
  const current = values[region];

  return (
    <View style={styles.container}>
      {/* Region selector */}
      <View style={styles.regionRow}>
        {(['shadows', 'midtones', 'highlights'] as Region[]).map(r => (
          <TouchableOpacity
            key={r}
            onPress={() => setRegion(r)}
            style={[styles.regionBtn, region === r && styles.regionBtnActive]}
          >
            <Text style={[styles.regionIcon, region === r && styles.regionIconActive]}>
              {REGION_ICONS[r]}
            </Text>
            <Text style={[styles.regionLabel, region === r && styles.regionLabelActive]}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Color wheel */}
      <View style={styles.wheelContainer}>
        <ColorWheel
          hue={current.hue}
          sat={current.sat}
          onHueSatChange={(h, s) => {
            onChange(region, 'hue', h);
            onChange(region, 'sat', s);
          }}
        />
        <View style={styles.wheelLabels}>
          <Text style={styles.hueSatText}>Hue {Math.round(current.hue)}  Sat {Math.round(current.sat)}</Text>
        </View>
      </View>

      <AdjustmentSlider
        label="Luminance"
        value={current.lum}
        min={-100}
        max={100}
        onValueChange={v => onChange(region, 'lum', v)}
        trackColor={{ left: '#333', right: '#fff' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 8 },
  regionRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  regionBtn: {
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  regionBtnActive: {
    borderColor: '#666',
    backgroundColor: '#333',
  },
  regionIcon: { color: '#666', fontSize: 18, marginBottom: 2 },
  regionIconActive: { color: '#ddd' },
  regionLabel: { color: '#666', fontSize: 11 },
  regionLabelActive: { color: '#ddd' },
  wheelContainer: { alignItems: 'center', marginBottom: 8 },
  wheelLabels: { marginTop: 4 },
  hueSatText: { color: '#888', fontSize: 12 },
});
