import { useState, useCallback } from 'react';

export interface LightAdjustments {
  exposure: number;    // -5 to +5
  contrast: number;    // -100 to +100
  highlights: number;  // -100 to +100
  shadows: number;     // -100 to +100
  whites: number;      // -100 to +100
  blacks: number;      // -100 to +100
}

export interface ColorAdjustments {
  temp: number;        // -100 to +100
  tint: number;        // -100 to +100
  vibrance: number;    // -100 to +100
  saturation: number;  // -100 to +100
}

export interface EffectAdjustments {
  texture: number;     // -100 to +100
  clarity: number;     // -100 to +100
  dehaze: number;      // -100 to +100
  vignette: number;    // -100 to +100
  grain: number;       // 0 to +100
}

export type HSLChannel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const HSL_CHANNEL_NAMES = ['Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Purple', 'Magenta'] as const;

export interface HSLAdjustments {
  hue: number[];         // 8 values, -180 to +180
  saturation: number[];  // 8 values, -100 to +100
  luminance: number[];   // 8 values, -100 to +100
}

export interface ToneCurvePoint {
  x: number;
  y: number;
}

export interface ColorGradingAdjustments {
  shadows: { hue: number; sat: number; lum: number };
  midtones: { hue: number; sat: number; lum: number };
  highlights: { hue: number; sat: number; lum: number };
}

export interface ImageAdjustments {
  light: LightAdjustments;
  color: ColorAdjustments;
  effects: EffectAdjustments;
  hsl: HSLAdjustments;
  toneCurve: ToneCurvePoint[];
  colorGrading: ColorGradingAdjustments;
}

const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  light: {
    exposure: 0,
    contrast: 0,
    highlights: 0,
    shadows: 0,
    whites: 0,
    blacks: 0,
  },
  color: {
    temp: 0,
    tint: 0,
    vibrance: 0,
    saturation: 0,
  },
  effects: {
    texture: 0,
    clarity: 0,
    dehaze: 0,
    vignette: 0,
    grain: 0,
  },
  hsl: {
    hue: [0, 0, 0, 0, 0, 0, 0, 0],
    saturation: [0, 0, 0, 0, 0, 0, 0, 0],
    luminance: [0, 0, 0, 0, 0, 0, 0, 0],
  },
  toneCurve: [
    { x: 0, y: 0 },
    { x: 0.25, y: 0.25 },
    { x: 0.5, y: 0.5 },
    { x: 0.75, y: 0.75 },
    { x: 1, y: 1 },
  ],
  colorGrading: {
    shadows: { hue: 0, sat: 0, lum: 0 },
    midtones: { hue: 0, sat: 0, lum: 0 },
    highlights: { hue: 0, sat: 0, lum: 0 },
  },
};

export function useImageAdjustments() {
  const [adjustments, setAdjustments] = useState<ImageAdjustments>(DEFAULT_ADJUSTMENTS);

  const updateLight = useCallback((key: keyof LightAdjustments, value: number) => {
    setAdjustments(prev => ({ ...prev, light: { ...prev.light, [key]: value } }));
  }, []);

  const updateColor = useCallback((key: keyof ColorAdjustments, value: number) => {
    setAdjustments(prev => ({ ...prev, color: { ...prev.color, [key]: value } }));
  }, []);

  const updateEffects = useCallback((key: keyof EffectAdjustments, value: number) => {
    setAdjustments(prev => ({ ...prev, effects: { ...prev.effects, [key]: value } }));
  }, []);

  const updateHSL = useCallback((
    type: 'hue' | 'saturation' | 'luminance',
    channel: number,
    value: number
  ) => {
    setAdjustments(prev => {
      const newArr = [...prev.hsl[type]];
      newArr[channel] = value;
      return { ...prev, hsl: { ...prev.hsl, [type]: newArr } };
    });
  }, []);

  const updateToneCurve = useCallback((points: ToneCurvePoint[]) => {
    setAdjustments(prev => ({ ...prev, toneCurve: points }));
  }, []);

  const updateColorGrading = useCallback((
    region: 'shadows' | 'midtones' | 'highlights',
    key: 'hue' | 'sat' | 'lum',
    value: number
  ) => {
    setAdjustments(prev => ({
      ...prev,
      colorGrading: {
        ...prev.colorGrading,
        [region]: { ...prev.colorGrading[region], [key]: value },
      },
    }));
  }, []);

  const reset = useCallback(() => {
    setAdjustments(DEFAULT_ADJUSTMENTS);
  }, []);

  const getShaderUniforms = useCallback(() => {
    const { light, color, effects, hsl, toneCurve, colorGrading } = adjustments;
    return {
      exposure: light.exposure,
      contrast: light.contrast,
      highlights: light.highlights,
      shadows: light.shadows,
      whites: light.whites,
      blacks: light.blacks,
      temp: color.temp,
      tint: color.tint,
      vibrance: color.vibrance,
      saturation: color.saturation,
      texture_amount: effects.texture,
      clarity: effects.clarity,
      dehaze: effects.dehaze,
      vignette: effects.vignette,
      grain: effects.grain,
      hsl_hue: hsl.hue,
      hsl_sat: hsl.saturation,
      hsl_lum: hsl.luminance,
      curve_pts: toneCurve.flatMap(p => [p.x, p.y]),
      grading_sh_hue: colorGrading.shadows.hue,
      grading_sh_sat: colorGrading.shadows.sat,
      grading_sh_lum: colorGrading.shadows.lum,
      grading_mid_hue: colorGrading.midtones.hue,
      grading_mid_sat: colorGrading.midtones.sat,
      grading_mid_lum: colorGrading.midtones.lum,
      grading_hi_hue: colorGrading.highlights.hue,
      grading_hi_sat: colorGrading.highlights.sat,
      grading_hi_lum: colorGrading.highlights.lum,
    };
  }, [adjustments]);

  return {
    adjustments,
    updateLight,
    updateColor,
    updateEffects,
    updateHSL,
    updateToneCurve,
    updateColorGrading,
    reset,
    getShaderUniforms,
  };
}
