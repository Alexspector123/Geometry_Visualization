import { IViewportData } from '@/components/common/grid/Grid';
import { LabelPool, type LabelRef } from '@/components/common/grid/LabelPool';
import { FLOATS_PER_SEGMENT } from '@/constants';
import { IGeoElement } from '@/interface';
import { useCanvasStore } from '@/stores/canvasStore';
import { useGeoStore } from '@/stores/geoStore';
import { useToolStore } from '@/stores/toolStore';
import { Billboard, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';

const MAX_ELEMENT_LABELS = 48;
const LABEL_SIZE = 0.32;
const POINT_OFFSET_PX = 14;

const MIN_LABEL_ZOOM = 8;

type Anchor = { x: number; y: number; z: number };

function anchorFor(
  element: IGeoElement,
  is3D: boolean,
  graphSegments: Record<string, Float32Array>,
): Anchor | null {
  const params = element.params;
  switch (element.type) {
    case 'POINT':
      if (!params || !Number.isFinite(params.x) || !Number.isFinite(params.y)) return null;
      return { x: params.x, y: params.y, z: is3D ? (params.z ?? 0) : 0 };

    case 'LINE':
      if (is3D || !params?.p1 || !params?.p2) return null;
      return { x: (params.p1.x + params.p2.x) / 2, y: (params.p1.y + params.p2.y) / 2, z: 0 };

    case 'CIRCLE':
      if (is3D || !params?.center || params.radius === undefined) return null;
      return { x: params.center.x, y: params.center.y + params.radius, z: 0 };

    case 'GRAPH': {
      if (is3D) return null;
      const seg = graphSegments[element.id];
      if (!seg || seg.length < FLOATS_PER_SEGMENT) return null;
      const mid = Math.floor(seg.length / FLOATS_PER_SEGMENT / 2) * FLOATS_PER_SEGMENT;
      return { x: seg[mid], y: seg[mid + 1], z: 0 };
    }

    default:
      return null;
  }
}

export const LabelLayer = (props: {
  expressions: IGeoElement[];
  viewportRef: React.RefObject<IViewportData>;
}) => {
  const { expressions, viewportRef } = props;
  const { elements } = useGeoStore();
  const is3D = useCanvasStore((state) => state.is3D);
  const graphSegments = useCanvasStore((state) => state.graphSegments);
  const selectedId = useToolStore((state) => state.selectedId);
  const hoveredId = useToolStore((state) => state.hoveredId);

  const pool = useMemo(
    () =>
      Array.from(
        { length: MAX_ELEMENT_LABELS },
        (): LabelRef => ({
          groupRef: { current: null },
          textRef: { current: null },
        }),
      ),
    [],
  );

  // Recomputed per render
  const visible = useMemo(() => {
    const withAnchor = expressions
      .filter((e) => e.isVisible)
      .map((e) => {
        const geoEl = elements.get(e.id);
        if (!geoEl) return null;
        const anchor = anchorFor(geoEl, is3D, graphSegments);
        if (!anchor) return null;
        return { id: e.id, label: geoEl.label, color: geoEl.color, anchor };
      })
      .filter((v): v is NonNullable<typeof v> => v !== null);

    const score = (id: string) => (id === selectedId ? 0 : id === hoveredId ? 1 : 2);
    withAnchor.sort((a, b) => score(a.id) - score(b.id));

    return withAnchor.slice(0, MAX_ELEMENT_LABELS);
  }, [expressions, elements, is3D, graphSegments, selectedId, hoveredId]);

  useFrame(() => {
    const zoom = viewportRef.current?.zoom ?? 40;
    const hideAll = !is3D && zoom < MIN_LABEL_ZOOM;

    let i = 0;
    for (; i < visible.length && !hideAll; i++) {
      const { groupRef, textRef } = pool[i];
      const group = groupRef.current;
      const { label, color, anchor } = visible[i];

      if (group) {
        group.visible = true;
        const offsetY = is3D ? 0 : POINT_OFFSET_PX / zoom;
        group.position.set(anchor.x, anchor.y + offsetY, anchor.z);
      }
      const text = textRef.current;
      if (text) {
        text.fontSize = is3D ? LABEL_SIZE : 12 / zoom;
        if (text.text !== label) text.text = label;
        if (text.color !== color) text.color = color;
      }
    }
    for (; i < MAX_ELEMENT_LABELS; i++) {
      const group = pool[i].groupRef.current;
      if (group) group.visible = false;
    }
  });

  if (is3D) {
    return (
      <>
        {pool.map((ref, i) => (
          <group key={i} ref={ref.groupRef} visible={false}>
            <Billboard>
              <Text
                ref={ref.textRef}
                fontSize={LABEL_SIZE}
                color='white'
                anchorX='center'
                anchorY='middle'
                children={undefined}
              />
            </Billboard>
          </group>
        ))}
      </>
    );
  }

  return <LabelPool refs={pool} color='white' rotation={[0, 0, 0]} />;
};
