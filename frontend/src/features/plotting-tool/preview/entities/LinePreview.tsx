import { CLIP_PLANES } from '@/components/common/grid/3DGrid/utils';
import { IViewportData } from '@/components/common/grid/Grid';
import {
  PREVIEW_STYLE,
  useGeometryLineWidth,
  useGeometryPalette,
} from '@/features/plotting/style/geometryStyle';
import { viewportOffset, viewportScale } from '@/util/viewportSpace';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { Line2, LineGeometry, LineMaterial } from 'three-stdlib';
import { previewState } from '../previewState';

export const LinePreview = ({ viewportRef }: { viewportRef?: React.RefObject<IViewportData> }) => {
  const size = useThree((state) => state.size);
  const palette = useGeometryPalette();
  const lineWidth = useGeometryLineWidth();

  const { line2, geometry, material } = useMemo(() => {
    const geometry = new LineGeometry();
    const material = new LineMaterial({
      transparent: true,
      opacity: PREVIEW_STYLE.opacity,
      depthWrite: false,
      clippingPlanes: CLIP_PLANES,
    });

    const line2 = new Line2(geometry, material);
    line2.visible = false;
    line2.frustumCulled = false;
    return { line2, geometry, material };
  }, []);

  // Track the colour mode to align the ghost and object
  useEffect(() => {
    material.color.set(palette.construction);
    material.linewidth = lineWidth;
  }, [material, palette, lineWidth]);

  useEffect(() => {
    material.resolution.set(size.width, size.height);
  }, [material, size]);

  useFrame(() => {
    // LineMaterial sizes strokes in screen pixels
    // Line2 customs world = offset + scale * logical

    const viewport = viewportRef?.current;
    const scale = viewportScale(viewport);
    const [offsetX, offsetY, offsetZ] = viewportOffset(viewport);
    if (line2.scale.x !== scale) line2.scale.setScalar(scale);
    line2.position.set(offsetX, offsetY, offsetZ);

    const spec = previewState.spec;
    const points =
      spec?.type === 'line' && spec.subType !== 'VECTOR'
        ? spec.points
        : spec?.type === 'polyline'
          ? spec.points
          : null;

    if (!points || points.length == 0) {
      line2.visible = false;
      return;
    }

    const flat = new Float32Array(points.length * 3);
    for (let i = 0; i < points.length; i++) {
      flat[i * 3] = points[i].x;
      flat[i * 3 + 1] = points[i].y;
      flat[i * 3 + 2] = points[i].z ?? 0;
    }

    geometry.setPositions(flat);
    line2.computeLineDistances();
    line2.visible = true;
  });

  return <primitive object={line2} />;
};
