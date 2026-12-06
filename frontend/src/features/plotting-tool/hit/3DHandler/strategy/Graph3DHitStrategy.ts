import { mainThreadEvaluators } from '@/core/solvers/mainThreadEngine';
import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';
import { picker3D } from '../Picker3D';

export class Graph3DHitStrategy implements IHitStrategy {
  priority = 5;
  readonly supportedTypes = ['GRAPH'];
  readonly dimension = '3D' as const;

  private labelById = new Map<string, string>();

  updateIndex(id: string, data: any) {
    this.labelById.set(id, data?.label ?? '');
  }

  removeFromIndex(id: string) {
    this.labelById.delete(id);
  }

  collectCandidate(ctx: IHitContext, out: IHitResult[]) {
    const { renderer, ray, screenPoint } = ctx;
    if (!renderer || !ray || !screenPoint || picker3D.meshCount === 0) return;

    const hit = picker3D.pickPoint(renderer.gl, renderer.camera, screenPoint.x, screenPoint.y, ray);
    if (!hit) return;

    out.push({
      type: 'GRAPH',
      id: hit.ownerId,
      priority: this.priority,
      distance: ray.origin.distanceTo(hit.point),
      data: { x: hit.point.x, y: hit.point.y, z: hit.point.z },
      label: this.labelById.get(hit.ownerId) ?? '',
    });
  }

  project(_ownerId: string, x: number, y: number, z: number = 0): IProjection | null {
    // Dragging a 3D point along its host surface is not implemented in this pass
    return { x, y, z };
  }

  refine(
    ownerId: string,
    x: number,
    y: number,
    z: number | null,
    radius: number,
  ): IProjection | null {
    const evaluator = mainThreadEvaluators.peek(ownerId);
    if (!evaluator) return null;

    const [rx, ry, rz] = evaluator.refine_near(x, y, z ?? undefined, radius);
    return { x: rx, y: ry, z: rz };
  }
}
