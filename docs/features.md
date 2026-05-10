# LocoPhoto Features

## Image Editing Panels

### Light
- **Exposure** (-5 to +5): Overall brightness via EV stops
- **Contrast** (-100 to +100): Tone distribution around mid-grey
- **Highlights** (-100 to +100): Recover or boost bright tones
- **Shadows** (-100 to +100): Lift or crush dark tones
- **Whites** (-100 to +100): Clip point for the brightest tones
- **Blacks** (-100 to +100): Clip point for the darkest tones

### Color
- **Temp** (-100 to +100): Warm (orange) ↔ Cool (blue) white balance
- **Tint** (-100 to +100): Green ↔ Magenta white balance
- **Vibrance** (-100 to +100): Smart saturation (boosts muted hues more)
- **Saturation** (-100 to +100): Global colour intensity

### Effects
- **Texture** (-100 to +100): Fine detail enhancement
- **Clarity** (-100 to +100): Midtone contrast / micro-contrast
- **Dehaze** (-100 to +100): Haze removal / atmospheric effect
- **Vignette** (-100 to +100): Darkens edges (negative) or lightens (positive)
- **Grain** (0 to +100): Film-grain noise overlay

### Tone Curve
Interactive bezier curve with 5 draggable control points applied per-channel (R, G, B simultaneously). Drag points to reshape the luminosity response curve.

### HSL (Hue / Saturation / Luminance)
8 colour channels: Red, Orange, Yellow, Green, Teal, Blue, Purple, Magenta.
Per-channel controls:
- **Hue** (-180 to +180 degrees)
- **Saturation** (-100 to +100)
- **Luminance** (-100 to +100)

### Color Grading
Separate Shadows / Midtones / Highlights colour-wheel grading:
- **Color Wheel**: Drag to set Hue + Saturation of the colour cast
- **Luminance** (-100 to +100): Lighten or darken the tonal region

## Architecture

All adjustments are applied in a single-pass SKSL (Skia Shading Language) GPU shader, ensuring smooth real-time preview as sliders are moved.

## Build

Use EAS Build to compile an APK:
```
eas build --platform android --profile preview
```
