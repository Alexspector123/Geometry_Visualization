import { CLIP_PLANES } from '@/components/common/grid/3DGrid/utils';
import { GEOMETRY_STYLE, PREVIEW_STYLE } from '@/features/plotting/style/geometryStyle';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { Line2, LineGeometry, LineMaterial } from 'three-stdlib';
import { previewState } from '../previewState';

export const CirclePreview = () => {
  const size = useThree((state) => state.size);

  const { line2, geometry, material } = useMemo(() => {
    const geometry = new LineGeometry();
    const material = new LineMaterial({
      linewidth: GEOMETRY_STYLE.lineWidth,
      transparent: true,
      opacity: PREVIEW_STYLE.opacity,
      depthWrite: false,
      clippingPlanes: CLIP_PLANES,
    });
    material.color.set(GEOMETRY_STYLE.defaultColor);

    const line2 = new Line2(geometry, material);
    line2.visible = false;
    line2.frustumCulled = false;
    return { line2, geometry, material };
  }, []);

  useEffect(() => {
    material.resolution.set(size.width, size.height);
  }, [material, size]);

  useFrame(() => {
    const spec = previewState.spec;
    if (!spec || spec.type !== 'circle') {
      line2.visible = false;
      return;
    }

    const { center, radius } = spec;
    const flat: number[] = [];
    for (let i = 0; i < 64; i++) {
      const theta = (i / 64) * Math.PI * 2;
      flat.push(
        center.x + Math.cos(theta) * radius,
        center.y + Math.sin(theta) * radius,
        center.z ?? 0,
      );
    }
    flat.push(flat[0], flat[1], flat[2]);

    geometry.setPositions(flat);
    line2.computeLineDistances();
    line2.visible = true;
  });

  return <primitive object={line2} />;
};
