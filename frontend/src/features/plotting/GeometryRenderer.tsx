import { ImplicitGraph } from '@/components/canvas/ImplicitGraph';
import { IViewportData } from '@/components/common/Grid';
import { GeoElement } from '@/interface';
import { useGeoStore } from '@/stores/geoStore';
import { useToolStore } from '@/stores/toolStore';
import { Fragment } from 'react';
import { CircleEntity } from './entity/CircleEntity';
import { LineEntity } from './entity/LineEntity';
import { PointEntity } from './entity/PointEntity';

export const GeometryRenderer = ({
  expressions,
  viewportRef,
}: {
  expressions: GeoElement[];
  viewportRef: React.RefObject<IViewportData>;
}) => {
  const { elements } = useGeoStore();
  const { selectedId } = useToolStore();

  return (
    <group>
      {expressions.map((expr) => {
        const geoEl = elements.get(expr.id);
        if (!geoEl || !expr.isVisible) return null;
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
            return (
              <Fragment key={expr.id}>
                <ambientLight intensity={0.5} />
                <directionalLight position={[10, 10, 10]} intensity={1.5} />
                <ImplicitGraph element={geoEl} viewportRef={viewportRef} />
              </Fragment>
            );

          case 'CIRCLE':
            return <CircleEntity key={elKey} element={geoEl} isSelected={selectedId === expr.id} />;
          default:
            return null;
        }
      })}
    </group>
  );
};
