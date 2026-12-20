import { IViewportData } from '@/components/common/grid/Grid';
import { compileExpression } from '@/core/solvers/compiledCache';
import { IGeoElement } from '@/interface';
import { elementsInDimension, useCanvasStore } from '@/stores/canvasStore';
import { useGeoStore } from '@/stores/geoStore';
import { useToolStore } from '@/stores/toolStore';
import { Fragment, useMemo } from 'react';
import { ImplicitGraph } from '../canvas-page/graph-render/ImplicitGraph';
import { CircleEntity } from './entity/CircleEntity';
import { LineEntity } from './entity/LineEntity';
import { PointEntity } from './entity/PointEntity';
import { LabelLayer } from './LabelLayer';

export const GeometryRenderer = (props: {
  expressions: IGeoElement[];
  viewportRef: React.RefObject<IViewportData>;
}) => {
  const { expressions, viewportRef } = props;
  const { elements } = useGeoStore();
  const selectedId = useToolStore((state) => state.selectedId);
  const is3D = useCanvasStore((state) => state.is3D);

  // Only Element.dimension === is3D
  const renderList = useMemo(() => elementsInDimension(expressions, is3D), [expressions, is3D]);

  return (
    <group>
      {renderList.map((expr) => {
        const geoEl = elements.get(expr.id);
        if (!geoEl || !expr.isVisible) return null;
        if (!compileExpression(geoEl.expression || geoEl.definition)) return null;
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
      <LabelLayer expressions={renderList} viewportRef={viewportRef} />
    </group>
  );
};
