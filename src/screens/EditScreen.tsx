import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  Dimensions, Alert, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system/legacy';
import { makeImageFromView } from '@shopify/react-native-skia';
import ImageCanvas from '../components/ImageCanvas';
import LightPanel from '../components/panels/LightPanel';
import ColorPanel from '../components/panels/ColorPanel';
import EffectsPanel from '../components/panels/EffectsPanel';
import ToneCurvePanel from '../components/panels/ToneCurvePanel';
import HSLPanel from '../components/panels/HSLPanel';
import ColorGradingPanel from '../components/panels/ColorGradingPanel';
import { useImageAdjustments } from '../hooks/useImageAdjustments';
import { RootStackParamList } from '../../App';

type EditRouteProp = RouteProp<RootStackParamList, 'Edit'>;

type PanelKey = 'Light' | 'Color' | 'Effects' | 'Curve' | 'HSL' | 'Grading';

const PANELS: { key: PanelKey; label: string }[] = [
  { key: 'Light',   label: 'Light' },
  { key: 'Color',   label: 'Color' },
  { key: 'Effects', label: 'Effects' },
  { key: 'Curve',   label: 'Curve' },
  { key: 'HSL',     label: 'HSL' },
  { key: 'Grading', label: 'Grading' },
];

export default function EditScreen() {
  const navigation = useNavigation();
  const route = useRoute<EditRouteProp>();
  const { imageUri } = route.params;
  const [activePanel, setActivePanel] = useState<PanelKey>('Light');
  const [saving, setSaving] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const canvasRef = useRef<any>(null);

  const {
    adjustments,
    updateLight,
    updateColor,
    updateEffects,
    updateHSL,
    updateToneCurve,
    updateColorGrading,
    reset,
    getShaderUniforms,
  } = useImageAdjustments();

  const handleSave = useCallback(async () => {
    try {
      setSaving(true);
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Need media library access to save.');
        return;
      }
      const snapshot = await makeImageFromView(canvasRef);
      if (snapshot) {
        const b64 = snapshot.encodeToBase64();
        const path = FileSystem.cacheDirectory + `locophoto_${Date.now()}.jpg`;
        await FileSystem.writeAsStringAsync(path, b64, {
          encoding: FileSystem.EncodingType.Base64,
        });
        await MediaLibrary.saveToLibraryAsync(path);
        Alert.alert('Saved', 'Photo saved to your gallery!');
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Could not save photo.');
    } finally {
      setSaving(false);
    }
  }, []);

  const uniforms = getShaderUniforms();

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.topBtn}>
          <Text style={styles.topBtnText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Edit</Text>
        <View style={styles.topRight}>
          <TouchableOpacity onPress={reset} style={styles.topBtn}>
            <Text style={styles.topBtnText}>Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleSave} style={[styles.topBtn, styles.saveBtn]} disabled={saving}>
            <Text style={[styles.topBtnText, styles.saveBtnText]}>
              {saving ? '...' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Image preview */}
      <ImageCanvas ref={canvasRef} imageUri={imageUri} uniforms={uniforms} />

      {/* Panel tab bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar} contentContainerStyle={styles.tabContent}>
        {PANELS.map(p => (
          <TouchableOpacity
            key={p.key}
            onPress={() => setActivePanel(p.key)}
            style={[styles.tab, activePanel === p.key && styles.tabActive]}
          >
            <Text style={[styles.tabText, activePanel === p.key && styles.tabTextActive]}>
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Panel content */}
      <ScrollView style={styles.panelScroll} showsVerticalScrollIndicator={false}>
        {activePanel === 'Light' && (
          <LightPanel values={adjustments.light} onChange={updateLight} />
        )}
        {activePanel === 'Color' && (
          <ColorPanel values={adjustments.color} onChange={updateColor} />
        )}
        {activePanel === 'Effects' && (
          <EffectsPanel values={adjustments.effects} onChange={updateEffects} />
        )}
        {activePanel === 'Curve' && (
          <ToneCurvePanel points={adjustments.toneCurve} onChange={updateToneCurve} />
        )}
        {activePanel === 'HSL' && (
          <HSLPanel values={adjustments.hsl} onChange={updateHSL} />
        )}
        {activePanel === 'Grading' && (
          <ColorGradingPanel values={adjustments.colorGrading} onChange={updateColorGrading} />
        )}
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const { width: SW } = Dimensions.get('window');

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1c1c1e' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    height: 48,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#333',
  },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { color: '#fff', fontSize: 16, fontWeight: '600' },
  topBtn: { padding: 8 },
  topBtnText: { color: '#aaa', fontSize: 14 },
  saveBtn: { backgroundColor: '#2563eb', borderRadius: 8, paddingHorizontal: 14 },
  saveBtnText: { color: '#fff', fontWeight: '600' },
  tabBar: { maxHeight: 44, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#333' },
  tabContent: { paddingHorizontal: 8, alignItems: 'center' },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 2,
    borderRadius: 6,
  },
  tabActive: { backgroundColor: '#333' },
  tabText: { color: '#777', fontSize: 13, fontWeight: '500' },
  tabTextActive: { color: '#fff' },
  panelScroll: { flex: 1 },
});
