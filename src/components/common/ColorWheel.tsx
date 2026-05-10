import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Canvas, Circle, Paint, Skia, RadialGradient, vec, Path, Group } from '@shopify/react-native-skia';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';

const SIZE = 180;
const RADIUS = SIZE / 2 - 10;
const CX = SIZE / 2;
const CY = SIZE / 2;

function hueToRgb(hue: number) {
  const h = hue / 60;
  const x = 1 - Math.abs((h % 2) - 1);
  let r = 0, g = 0, b = 0;
  if (h < 1) { r = 1; g = x; }
  else if (h < 2) { r = x; g = 1; }
  else if (h < 3) { g = 1; b = x; }
  else if (h < 4) { g = x; b = 1; }
  else if (h < 5) { r = x; b = 1; }
  else { r = 1; b = x; }
  return `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;
}

interface Props {
  hue: number;       // 0-360
  sat: number;       // 0-100
  onHueSatChange: (hue: number, sat: number) => void;
}

export default function ColorWheel({ hue, sat, onHueSatChange }: Props) {
  // Compute dot position from hue+sat
  const angle = (hue * Math.PI) / 180;
  const satNorm = sat / 100;
  const dotX = CX + RADIUS * satNorm * Math.cos(angle);
  const dotY = CY - RADIUS * satNorm * Math.sin(angle);

  const handleMove = useCallback((x: number, y: number) => {
    const dx = x - CX;
    const dy = y - CY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const newSat = Math.min(dist / RADIUS, 1) * 100;
    const newHue = ((Math.atan2(-dy, dx) * 180) / Math.PI + 360) % 360;
    onHueSatChange(newHue, newSat);
  }, [onHueSatChange]);

  const pan = Gesture.Pan()
    .runOnJS(true)
    .onBegin(e => handleMove(e.x, e.y))
    .onUpdate(e => handleMove(e.x, e.y));

  // Build color wheel segments using pie slices
  const segments = 12;
  const wheelPath = Skia.Path.Make();
  wheelPath.addCircle(CX, CY, RADIUS);

  return (
    <GestureDetector gesture={pan}>
      <Canvas style={{ width: SIZE, height: SIZE }}>
        {/* Wheel built from a conic-like fill using many triangles */}
        {Array.from({ length: segments }).map((_, i) => {
          const a1 = (i / segments) * Math.PI * 2;
          const a2 = ((i + 1) / segments) * Math.PI * 2;
          const p = Skia.Path.Make();
          p.moveTo(CX, CY);
          p.lineTo(CX + RADIUS * Math.cos(a1), CY + RADIUS * Math.sin(a1));
          p.lineTo(CX + RADIUS * Math.cos(a2), CY + RADIUS * Math.sin(a2));
          p.close();
          const hueDeg = ((i / segments) * 360 + 360) % 360;
          // Approximate hue color
          const h = hueDeg;
          const r = Math.round(255 * (0.5 + 0.5 * Math.cos((h - 0) * Math.PI / 180)));
          const g = Math.round(255 * (0.5 + 0.5 * Math.cos((h - 120) * Math.PI / 180)));
          const b = Math.round(255 * (0.5 + 0.5 * Math.cos((h - 240) * Math.PI / 180)));
          return <Path key={i} path={p} color={`rgb(${r},${g},${b})`} />;
        })}
        {/* White radial overlay for saturation */}
        <Circle cx={CX} cy={CY} r={RADIUS}>
          <RadialGradient
            c={vec(CX, CY)}
            r={RADIUS}
            colors={['white', 'transparent']}
          />
        </Circle>
        {/* Dark border circle */}
        <Circle cx={CX} cy={CY} r={RADIUS} color="transparent" style="stroke" strokeWidth={1.5} />
        {/* Dot */}
        <Circle cx={dotX} cy={dotY} r={8} color="rgba(255,255,255,0.9)" />
        <Circle cx={dotX} cy={dotY} r={6} color={`hsl(${hue},${sat}%,50%)`} />
      </Canvas>
    </GestureDetector>
  );
}
