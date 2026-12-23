import { mainThreadEvaluators } from '@/core/solvers/mainThreadEngine';
import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';
import * as THREE from 'three';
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
    if (!hit || !this.labelById.has(hit.ownerId)) return;

    const logical = picker3D.worldPointToLogical(hit.ownerId, hit.point) ?? hit.point;

    out.push({
      type: 'GRAPH',
      id: hit.ownerId,
      priority: this.priority,
      distance: ray.origin.distanceTo(hit.point),
      data: { x: logical.x, y: logical.y, z: logical.z },
      label: this.labelById.get(hit.ownerId) ?? '',
    });
  }

  project(
    ownerId: string,
    x: number,
    y: number,
    z: number = 0,
    ray?: THREE.Ray,
  ): IProjection | null {
    if (ray) {
      const worldHit = picker3D.raycastOwner(ownerId, ray);
      if (worldHit) {
        const point = picker3D.worldPointToLogical(ownerId, worldHit) ?? worldHit;
        return { x: point.x, y: point.y, z: point.z };
      }
    }

    const point = picker3D.nearestVertexOnOwnerMesh(ownerId, x, y, z);
    return point ? { x: point.x, y: point.y, z: point.z } : null;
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
