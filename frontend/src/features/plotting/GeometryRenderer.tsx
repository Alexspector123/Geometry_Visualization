import { ImplicitGraph } from '@/components/canvas/ImplicitGraph';
import { IViewportData } from '@/components/common/Grid';
import { Expression } from '@/interface/Expression';
import { useGeoStore } from '@/stores/geoStore';
import { useToolStore } from '@/stores/toolStore';
import { Line as DreiLine, Sphere } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { memo, useMemo, useRef } from 'react';
import * as THREE from 'three';

export const GeometryRenderer = ({
  expressions,
  viewportRef,
}: {
  expressions: Expression[];
  viewportRef: React.RefObject<IViewportData>;
}) => {
  const { elements } = useGeoStore();
  const { selectedId } = useToolStore();
  return (
    <group>
      {expressions.map((expr) => {
        const geoEl = elements.get(expr.id);
        if (!geoEl || !expr.visible) return null;
        const elKey = `${expr.id}-${geoEl.definition}`;
        switch (geoEl.type) {
          case 'POINT':
            return <PointEntity key={elKey} element={geoEl} isSelected={selectedId === expr.id} />;

          case 'LINE':
            return (
              <LineEntity
                key={elKey}
                element={geoEl}
                viewport={viewportRef.current}
                isSelected={selectedId === expr.id}
              />
            );

          case 'GRAPH':
            return <ImplicitGraph key={expr.id} expression={expr} viewportRef={viewportRef} />;

          default:
            return null;
        }
      })}
    </group>
  );
};

const PointEntity = memo(function PointEntity({ element, isSelected }: any) {
  const { x, y, z } = element.params || { x: 0, y: 0, z: 0 };
  const meshRef = useRef<THREE.Group>(null!);
  const worldPos = new THREE.Vector3();

  useFrame(({ camera }) => {
    if (!meshRef.current) return;

    if (camera instanceof THREE.OrthographicCamera) {
      const s = 40 / camera.zoom;
      meshRef.current.scale.set(s, s, s);
    } else if (camera instanceof THREE.PerspectiveCamera) {
      meshRef.current.getWorldPosition(worldPos);
      const dist = camera.position.distanceTo(worldPos);
      const s = dist * 0.05;
      meshRef.current.scale.set(s, s, s);
    }
  });
  return (
    <group ref={meshRef} position={[x, y, z]}>
      <Sphere args={[0.15, 16, 16]}>
        <meshStandardMaterial
          color={isSelected ? '#facc15' : element.color || '#3b82f6'}
          emissive={isSelected ? '#facc15' : 'black'}
          emissiveIntensity={0.5}
        />
      </Sphere>
    </group>
  );
});

const LineEntity = memo(function LineEntity({ element, viewport, isSelected }: any) {
  const { a, b, c, isInfinite, p1, p2, subType } = element.params || { a: 0, b: 0, c: 0 };
  if (!isInfinite) {
    if (subType === 'VECTOR') {
      return (
        <arrowHelper
          args={[
            new THREE.Vector3(p2.x - p1.x, p2.y - p1.y, 0).normalize(),
            new THREE.Vector3(p1.x, p1.y, 0),
            Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2),
            isSelected ? '#facc15' : element.color,
            0.2,
            0.1,
          ]}
        />
      );
    }
    const points = [new THREE.Vector3(p1.x, p1.y, 0), new THREE.Vector3(p2.x, p2.y, 0)];
    return (
      <DreiLine points={points} color={isSelected ? '#facc15' : element.color} lineWidth={3} />
    );
  }
  if (subType === 'RAY') {
    const direction = new THREE.Vector3(p2.x - p1.x, p2.y - p1.y, 0).normalize();
    const farPoint = new THREE.Vector3(p1.x, p1.y, 0).add(direction.multiplyScalar(1000));
    return (
      <DreiLine
        points={[new THREE.Vector3(p1.x, p1.y, 0), farPoint]}
        color={element.color}
        lineWidth={3}
      />
    );
  }
  const points = useMemo(() => {
    if (!viewport) return [];
    const { minX, maxX, minY, maxY } = viewport;
    const pts: THREE.Vector3[] = [];
    if (Math.abs(b) > 0.0001) {
      const y1 = (-c - a * minX) / b;
      if (y1 >= minY && y1 <= maxY) pts.push(new THREE.Vector3(minX, y1, 0));
      const y2 = (-c - a * maxX) / b;
      if (y2 >= minY && y2 <= maxY) pts.push(new THREE.Vector3(maxX, y2, 0));
    }
    if (Math.abs(a) > 0.0001) {
      const x1 = (-c - b * minY) / a;
      if (x1 >= minX && x1 <= maxX) pts.push(new THREE.Vector3(x1, minY, 0));
      const x2 = (-c - b * maxY) / a;
      if (x2 >= minX && x2 <= maxX) pts.push(new THREE.Vector3(x2, maxY, 0));
    }
    return pts.length >= 2 ? [pts[0], pts[1]] : [];
  }, [a, b, c, viewport]);

  if (points.length < 2) return null;
  return <DreiLine points={points} color={isSelected ? '#facc15' : element.color} lineWidth={3} />;
});
