import React, { useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Image,
  Dimensions, StatusBar, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Home'>;

const { width: SW, height: SH } = Dimensions.get('window');

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();

  useEffect(() => {
    (async () => {
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    })();
  }, []);

  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      allowsEditing: false,
    });
    if (!result.canceled && result.assets.length > 0) {
      navigation.navigate('Edit', { imageUri: result.assets[0].uri });
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchCameraAsync({ quality: 1 });
    if (!result.canceled && result.assets.length > 0) {
      navigation.navigate('Edit', { imageUri: result.assets[0].uri });
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.appName}>LocoPhoto</Text>
        <Text style={styles.tagline}>Local Photoshop for your phone</Text>
      </View>

      <View style={styles.previewArea}>
        <View style={styles.placeholderBox}>
          <Text style={styles.placeholderIcon}>🖼️</Text>
          <Text style={styles.placeholderText}>Pick a photo to start editing</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.primaryBtn} onPress={pickFromGallery}>
          <Text style={styles.primaryBtnIcon}>⬆</Text>
          <Text style={styles.primaryBtnText}>Choose from Gallery</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn} onPress={takePhoto}>
          <Text style={styles.secondaryBtnIcon}>📷</Text>
          <Text style={styles.secondaryBtnText}>Take a Photo</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        Adjust exposure, colors, curves, HSL & more
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#111',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 16,
  },
  appName: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 1,
  },
  tagline: {
    color: '#888',
    fontSize: 14,
    marginTop: 4,
  },
  previewArea: {
    flex: 1,
    width: SW - 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#333',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  placeholderIcon: { fontSize: 48, marginBottom: 12 },
  placeholderText: { color: '#555', fontSize: 14 },
  actions: {
    width: SW - 48,
    marginBottom: 16,
    gap: 12,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
    borderRadius: 14,
    paddingVertical: 16,
    gap: 10,
  },
  primaryBtnIcon: { fontSize: 18 },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#222',
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#444',
    gap: 10,
  },
  secondaryBtnIcon: { fontSize: 18 },
  secondaryBtnText: { color: '#ddd', fontSize: 15, fontWeight: '500' },
  footer: {
    color: '#444',
    fontSize: 12,
    marginBottom: 24,
    textAlign: 'center',
  },
});
