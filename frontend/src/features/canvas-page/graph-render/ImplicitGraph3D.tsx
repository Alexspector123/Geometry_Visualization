import { CLIP_PLANES } from '@/components/common/grid/3DGrid/Grid3D.utils';
import { IMeshData } from '@/core/algorithms/Meshing';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { isValidBuffer } from './util';

export const ImplicitGraph3D = (props: {
  meshData: IMeshData;
  color: string;
  viewportScale?: number;
}) => {
  const { meshData, color, viewportScale = 1 } = props;
  const geometryRef = useRef<THREE.BufferGeometry>(null);
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    const geo = geometryRef.current;
    if (!geo) return;

    geo.dispose();

    if (!isValidBuffer(meshData.verticePositions) || meshData.indices.length === 0) {
      return;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(meshData.verticePositions, 3));

    if (meshData.normals) {
      geo.setAttribute('normal', new THREE.BufferAttribute(meshData.normals, 3));
    }

    geo.setIndex(new THREE.BufferAttribute(meshData.indices, 1));
    geo.computeBoundingSphere();

    return () => {
      geo.dispose();
    };
  }, [meshData]);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.scale.setScalar(viewportScale);
    }
  });

  return (
    <group ref={groupRef}>
      <mesh castShadow receiveShadow>
        <bufferGeometry ref={geometryRef} />
        <meshLambertMaterial
          color={color}
          side={THREE.DoubleSide}
          clippingPlanes={CLIP_PLANES}
          clipShadows={true}
        />
      </mesh>
    </group>
  );
};
