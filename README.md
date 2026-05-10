# LocoPhoto

Local Photoshop — a Lightroom-style photo editor for Android, built with React Native + Expo.

## Features

- **Light**: Exposure, Contrast, Highlights, Shadows, Whites, Blacks
- **Color**: Temperature, Tint, Vibrance, Saturation
- **Effects**: Texture, Clarity, Dehaze, Vignette, Grain
- **Tone Curve**: Interactive 5-point bezier curve
- **HSL**: Per-hue Hue/Saturation/Luminance (8 channels)
- **Color Grading**: Shadow/Midtone/Highlight color wheels

All edits are applied in real-time via a single GPU shader (SKSL / Skia).

## Tech Stack

- React Native + Expo SDK 54
- `@shopify/react-native-skia` — GPU rendering & SKSL shaders
- `expo-image-picker` — gallery & camera access
- `expo-media-library` — save to gallery
- `react-native-gesture-handler` — tone curve interaction
- `@react-navigation/native` — screen navigation

## Getting Started

```bash
npm install
npx expo start
```

## Build APK with EAS

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo account
eas login

# Build preview APK (no store signing)
eas build --platform android --profile preview
```

## Project Structure

```
src/
  screens/       HomeScreen, EditScreen
  components/
    panels/      LightPanel, ColorPanel, EffectsPanel,
                 ToneCurvePanel, HSLPanel, ColorGradingPanel
    common/      AdjustmentSlider, ColorWheel
    ImageCanvas  Skia GPU canvas with shader
  hooks/         useImageAdjustments
  shaders/       colorGrading.ts (SKSL source)
docs/
  features.md
```
