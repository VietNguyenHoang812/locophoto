import React, { forwardRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import {
  Canvas,
  Image,
  useImage,
  Skia,
  RuntimeShader,
} from '@shopify/react-native-skia';
import { COLOR_GRADING_SHADER } from '../shaders/colorGrading';

const { width: SCREEN_W } = Dimensions.get('window');

interface Props {
  imageUri: string | null;
  uniforms: Record<string, number | number[]>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ImageCanvas = forwardRef<any, Props>(
  ({ imageUri, uniforms }, ref) => {
    const image = useImage(imageUri ?? '');

    const runtimeEffect = useMemo(() => {
      try {
        return Skia.RuntimeEffect.Make(COLOR_GRADING_SHADER);
      } catch (e) {
        console.error('Shader compile error:', e);
        return null;
      }
    }, []);

    if (!image) {
      return <View style={[styles.container, { height: SCREEN_W }]} />;
    }

    const imgW = image.width();
    const imgH = image.height();
    const aspect = imgH / imgW;
    const drawW = SCREEN_W;
    const drawH = drawW * aspect;

    const shaderUniforms = {
      iResolution: [drawW, drawH],
      ...uniforms,
    };

    return (
      <Canvas ref={ref} style={[styles.container, { width: drawW, height: drawH }]}>
        <Image
          image={image}
          x={0}
          y={0}
          width={drawW}
          height={drawH}
          fit="cover"
        >
          {runtimeEffect && (
            <RuntimeShader source={runtimeEffect} uniforms={shaderUniforms} />
          )}
        </Image>
      </Canvas>
    );
  }
);

ImageCanvas.displayName = 'ImageCanvas';
export default ImageCanvas;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#111',
  },
});
