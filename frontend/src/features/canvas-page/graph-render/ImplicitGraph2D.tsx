import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

interface ISegment {
  x: number;
  y: number;
  len: number;
  ang: number;
}

const tempMatrixObject = new THREE.Object3D();

export const ImplicitGraph2D = (props: { linePositions: Float32Array; color: string }) => {
  const { linePositions, color } = props;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const segmentGeometry = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const segmentsInfo = useRef<ISegment[]>([]);

  useEffect(() => {
    return () => {
      if (meshRef.current) meshRef.current.dispose();
      segmentGeometry.dispose();
    };
  }, []);

  useEffect(() => {
    if (!linePositions || linePositions.length === 0) {
      if (meshRef.current) meshRef.current.count = 0;
      return;
    }

    const count = linePositions.length / 4;
    const newSegments: ISegment[] = [];

    for (let i = 0; i < count; i++) {
      const i4 = i * 4;
      const x1 = linePositions[i4],
        y1 = linePositions[i4 + 1];
      const x2 = linePositions[i4 + 2],
        y2 = linePositions[i4 + 3];

      const dx = x2 - x1;
      const dy = y2 - y1;
      newSegments.push({
        x: x1 + dx / 2,
        y: y1 + dy / 2,
        len: Math.sqrt(dx * dx + dy * dy),
        ang: Math.atan2(dy, dx),
      });
    }

    segmentsInfo.current = newSegments;
    if (meshRef.current) meshRef.current.count = newSegments.length;
  }, [linePositions, segmentGeometry]);

  useFrame(({ camera, size }) => {
    if (!meshRef.current || segmentsInfo.current.length === 0) return;

    const cam = camera as THREE.OrthographicCamera;
    const worldThickness = (2 * (cam.top - cam.bottom)) / (size.height * cam.zoom);

    segmentsInfo.current.forEach((seg, i) => {
      tempMatrixObject.position.set(seg.x, seg.y, 0);
      tempMatrixObject.rotation.z = seg.ang;
      tempMatrixObject.scale.set(seg.len, worldThickness, 1);
      tempMatrixObject.updateMatrix();
      meshRef.current!.setMatrixAt(i, tempMatrixObject.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    meshRef.current.computeBoundingSphere();
  });

  return (
    <instancedMesh ref={meshRef} args={[segmentGeometry, undefined, 100000]} frustumCulled={false}>
      <meshBasicMaterial color={color} />
    </instancedMesh>
  );
};
