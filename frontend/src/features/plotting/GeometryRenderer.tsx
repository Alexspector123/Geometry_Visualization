import { IViewportData } from '@/components/common/grid/Grid';
import { compileExpression } from '@/core/solvers/compiledCache';
import { IGeoElement } from '@/interface';
import { elementsInDimension, useCanvasStore } from '@/stores/canvasStore';
import { useGeoStore } from '@/stores/geoStore';
import { useToolStore } from '@/stores/toolStore';
import { useMemo } from 'react';
import { ImplicitGraph } from '../canvas-page/graph-render/ImplicitGraph';
import { CircleEntity } from './entity/CircleEntity';
import { LineEntity } from './entity/LineEntity';
import { PointEntity } from './entity/PointEntity';
import { LabelLayer } from './LabelLayer';

const reportedDrops = new Set<string>();

const reportDrop = (element: IGeoElement, reason: string): void => {
  if (process.env.NODE_ENV === 'production') return;

  const key = `${element.id}|${element.definition}|${reason}`;
  if (reportedDrops.has(key)) return;
  reportedDrops.add(key);

  console.warn(
    `GeometryRenderer: not rendering ${element.label || element.id} ` +
      `("${element.definition}"): ${reason}.`,
  );
};

export const GeometryRenderer = (props: {
  expressions: IGeoElement[];
  viewportRef: React.RefObject<IViewportData>;
}) => {
  const { expressions, viewportRef } = props;
  const { elements } = useGeoStore();
  const selectedId = useToolStore((state) => state.selectedId);
  const is3D = useCanvasStore((state) => state.is3D);

  const renderList = useMemo(() => elementsInDimension(expressions, is3D), [expressions, is3D]);

  return (
    <group>
      {renderList.map((expr) => {
        const geoEl = elements.get(expr.id);
        if (!geoEl || !expr.isVisible) return null;
        if ((geoEl.dimension ?? '2D') !== (is3D ? '3D' : '2D')) return null;

        if (geoEl.type === 'GRAPH' && !compileExpression(geoEl.expression || geoEl.definition)) {
          reportDrop(geoEl, 'definition does not parse');
          return null;
        }

        const elKey = `${expr.id}-${geoEl.definition}`;
        switch (geoEl.type) {
          case 'POINT':
            return (
              <PointEntity
                key={elKey}
                element={geoEl}
                isSelected={selectedId === expr.id}
                viewportRef={viewportRef}
              />
            );

          case 'LINE':
            return (
              <LineEntity
                key={elKey}
                element={geoEl}
                viewportRef={viewportRef}
                isSelected={selectedId === expr.id}
              />
            );

          case 'GRAPH':
            return (
              <ImplicitGraph
                key={expr.id}
                element={geoEl}
                viewportRef={viewportRef}
                displayMode={geoEl.displayMode}
              />
            );

          case 'CIRCLE':
            return (
              <CircleEntity
                key={elKey}
                element={geoEl}
                isSelected={selectedId === expr.id}
                viewportRef={viewportRef}
              />
            );
          default:
            reportDrop(geoEl, `no renderer for type ${geoEl.type}`);
            return null;
        }
      })}
      <LabelLayer expressions={renderList} viewportRef={viewportRef} />
    </group>
  );
};
