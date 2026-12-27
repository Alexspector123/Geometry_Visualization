import { BaseTool, InteractionContext, PreviewElement, Vec3 } from '@/interface/Tool';
import { setCursor } from '@/util';
import { addPoint } from '../addPoint';
import { picker3D } from '../hit/3DHandler/Picker3D';

// Visual length of the drawn arrow, in world units. The normal itself is a unit vector,
// so this is the only knob needed to keep the arrow a readable size on any surface.
const NORMAL_LEN = 1;

export class NormalVectorTool extends BaseTool {
  id = 'normalVector';
  label = 'Normal Vector';

  hint() {
    return 'Click a surface to show its normal vector';
  }

  onPointerDown(ctx: InteractionContext) {
    const { is3D, hit, actions } = ctx;
    if (!is3D || hit?.type !== 'GRAPH') return;

    const graphId = hit.id;

    const { currentPointId, currentPointLabel, posForPreview: p1 } = addPoint(ctx);
    const normal = picker3D.nearestVertexNormal(graphId, p1.x, p1.y, p1.z ?? 0);
    if (!normal) return;

    const tip: Vec3 = {
      x: p1.x + normal.x * NORMAL_LEN,
      y: p1.y + normal.y * NORMAL_LEN,
      z: (p1.z ?? 0) + normal.z * NORMAL_LEN,
    };

    const tipId = crypto.randomUUID();
    const tipLabel = actions.getNextAvailableLabel('POINT');
    actions.addElement({
      id: tipId,
      label: tipLabel,
      definition: `Point(${tip.x}, ${tip.y}, ${tip.z})`,
      type: 'POINT',
      color: '#696969',
      isVisible: false,
      params: tip,
      parents: [],
      children: [],
    });

    actions.addElement({
      id: crypto.randomUUID(),
      label: actions.getNextAvailableLabel('LINE'),
      definition: `Vector(${currentPointLabel}, ${tipLabel})`,
      type: 'LINE',
      color: '#f97316',
      isVisible: true,
      parents: [currentPointId, tipId],
      children: [],
      params: undefined,
    });
  }

  onPointerMove(ctx: InteractionContext): void {
    setCursor(ctx.is3D && ctx.hit?.type === 'GRAPH' ? 'pointer' : 'default');
  }

  getPreview(ctx: InteractionContext): PreviewElement | null {
    const { is3D, hit } = ctx;
    if (!is3D || hit?.type !== 'GRAPH' || !hit.data) return null;

    const { x, y, z = 0 } = hit.data;
    const normal = picker3D.nearestVertexNormal(hit.id, x, y, z);
    if (!normal) return { type: 'point', point: { x, y, z } };

    return {
      type: 'line',
      points: [
        { x, y, z },
        { x: x + normal.x * NORMAL_LEN, y: y + normal.y * NORMAL_LEN, z: z + normal.z * NORMAL_LEN },
      ],
      subType: 'VECTOR',
    };
  }
}
