import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Canvas, Path, Circle, Skia } from '@shopify/react-native-skia';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { ToneCurvePoint } from '../../hooks/useImageAdjustments';

const SIZE = 240;
const PADDING = 20;
const INNER = SIZE - PADDING * 2;

function pointToCanvas(p: ToneCurvePoint) {
  return {
    x: PADDING + p.x * INNER,
    y: PADDING + (1 - p.y) * INNER,
  };
}

function canvasToPoint(x: number, y: number): ToneCurvePoint {
  return {
    x: Math.max(0, Math.min(1, (x - PADDING) / INNER)),
    y: Math.max(0, Math.min(1, 1 - (y - PADDING) / INNER)),
  };
}

function buildCurvePath(points: ToneCurvePoint[]) {
  const pts = points.map(pointToCanvas);
  const path = Skia.Path.Make();
  path.moveTo(pts[0].x, pts[0].y);

  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const cpx = (prev.x + curr.x) / 2;
    path.cubicTo(cpx, prev.y, cpx, curr.y, curr.x, curr.y);
  }
  return path;
}

interface Props {
  points: ToneCurvePoint[];
  onChange: (points: ToneCurvePoint[]) => void;
}

export default function ToneCurvePanel({ points, onChange }: Props) {
  const [dragging, setDragging] = useState<number | null>(null);

  const findNearest = useCallback((x: number, y: number) => {
    let nearest = -1;
    let minDist = 24;
    points.forEach((p, i) => {
      const cp = pointToCanvas(p);
      const d = Math.sqrt((cp.x - x) ** 2 + (cp.y - y) ** 2);
      if (d < minDist) { minDist = d; nearest = i; }
    });
    return nearest;
  }, [points]);

  const pan = Gesture.Pan()
    .runOnJS(true)
    .onBegin(e => {
      const idx = findNearest(e.x, e.y);
      setDragging(idx);
    })
    .onUpdate(e => {
      if (dragging === null || dragging < 0) return;
      const newPts = [...points];
      const np = canvasToPoint(e.x, e.y);
      // Keep x-order locked for first and last points
      if (dragging === 0) np.x = 0;
      if (dragging === points.length - 1) np.x = 1;
      newPts[dragging] = np;
      onChange(newPts);
    })
    .onEnd(() => setDragging(null));

  const curvePath = buildCurvePath(points);

  // Grid lines
  const gridPath = Skia.Path.Make();
  for (let i = 1; i < 4; i++) {
    const t = (i / 4) * INNER;
    gridPath.moveTo(PADDING + t, PADDING);
    gridPath.lineTo(PADDING + t, PADDING + INNER);
    gridPath.moveTo(PADDING, PADDING + t);
    gridPath.lineTo(PADDING + INNER, PADDING + t);
  }

  // Border
  const borderPath = Skia.Path.Make();
  borderPath.addRect({ x: PADDING, y: PADDING, width: INNER, height: INNER });

  return (
    <View style={styles.container}>
      <GestureDetector gesture={pan}>
        <Canvas style={{ width: SIZE, height: SIZE }}>
          {/* Background */}
          <Path path={Skia.Path.Make().addRect({ x: 0, y: 0, width: SIZE, height: SIZE })}
            color="#2a2a2a" />
          {/* Grid */}
          <Path path={gridPath} color="#444" style="stroke" strokeWidth={0.5} />
          {/* Border */}
          <Path path={borderPath} color="#555" style="stroke" strokeWidth={1} />
          {/* Diagonal baseline */}
          <Path
            path={(() => { const p = Skia.Path.Make(); p.moveTo(PADDING, PADDING + INNER); p.lineTo(PADDING + INNER, PADDING); return p; })()}
            color="#444" style="stroke" strokeWidth={0.5}
          />
          {/* Curve */}
          <Path path={curvePath} color="#fff" style="stroke" strokeWidth={2} />
          {/* Control points */}
          {points.map((p, i) => {
            const cp = pointToCanvas(p);
            return (
              <Circle key={i} cx={cp.x} cy={cp.y} r={6}
                color={dragging === i ? '#aaa' : '#ddd'} />
            );
          })}
        </Canvas>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 12,
  },
});
