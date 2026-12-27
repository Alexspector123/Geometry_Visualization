import type { IViewportData } from '@/components/common/grid/Grid';
import {
  isInsideLogicalBounds,
  isWithinPickRadius,
  logicalPointToPixel,
  pixelDistanceToSegment,
  worldRayToLogical,
} from '@/features/plotting-tool/hit/3DHandler/strategy/util';
import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';
import { logicalToWorld } from '@/util/viewportSpace';
import * as THREE from 'three';

interface IOnRim extends IProjection {
  distance: number;
}

type Viewport = IViewportData | null | undefined;
type Renderer = { camera: THREE.Camera; gl: THREE.WebGLRenderer };

// Rim samples used for the screen-space search
const RIM_SAMPLES = 64;

const scratchWorld = new THREE.Vector3();

export class Circle3DHitStrategy implements IHitStrategy {
  priority = 10;
  readonly supportedTypes = ['CIRCLE'];
  readonly dimension = '3D' as const;
  private circles = new Map<string, any>();

  updateIndex(id: string, data: any) {
    this.circles.set(id, data);
  }

  removeFromIndex(id: string) {
    this.circles.delete(id);
  }

  collectCandidate(ctx: IHitContext, out: IHitResult[]) {
    const { renderer, screenPoint, ray, viewport } = ctx;
    if (!renderer || !screenPoint || !ray) return;

    for (const [id, el] of this.circles.entries()) {
      const rim = this.pickRim(el.params, ray, viewport, screenPoint, renderer);
      if (!rim) continue;

      out.push({
        type: 'CIRCLE',
        id,
        priority: this.priority,
        distance: rim.distance,
        data: { x: rim.x, y: rim.y, z: rim.z },
        label: el.label,
      });
    }
  }

  project(
    ownerId: string,
    x: number,
    y: number,
    z: number = 0,
    ray?: THREE.Ray,
    viewport?: Viewport,
  ): IProjection | null {
    const params = this.circles.get(ownerId)?.params;
    if (ray) {
      const onPlane = this.rimAlongRay(params, ray, viewport);
      if (onPlane) return onPlane;
    }
    return this.rimOf(params, x, y, z);
  }

  // Find the rim point closest to the cursor on screen
  // Avoid ray-plane intersection since it becomes unreliable at steep viewing angles and may not find the closest point on the rim
  private pickRim(
    params: any,
    worldRay: THREE.Ray,
    viewport: Viewport,
    screenPoint: { x: number; y: number },
    renderer: Renderer,
  ): IOnRim | null {
    const { center, radius, normalAxis = 2 } = params ?? {};
    if (!center || radius === undefined || !(radius > 0)) return null;

    const uAxis = (normalAxis + 1) % 3;
    const vAxis = (normalAxis + 2) % 3;
    const centerArr = [center.x, center.y, center.z ?? 0];

    const rimAt = (theta: number): IProjection => {
      const out = [...centerArr];
      out[uAxis] += Math.cos(theta) * radius;
      out[vAxis] += Math.sin(theta) * radius;
      return { x: out[0], y: out[1], z: out[2] };
    };

    // Only use points visible to the camera and inside the viewport bounds
    const sampleAt = (i: number) => {
      const point = rimAt((i / RIM_SAMPLES) * Math.PI * 2);
      if (!isInsideLogicalBounds(point, viewport)) return null;
      const pixel = logicalPointToPixel(point, viewport, renderer);
      return pixel ? { point, pixel } : null;
    };

    const samples = Array.from({ length: RIM_SAMPLES }, (_, i) => sampleAt(i));

    let best: { distanceSq: number; point: IProjection } | null = null;
    for (let i = 0; i < RIM_SAMPLES; i++) {
      const from = samples[i];
      const to = samples[(i + 1) % RIM_SAMPLES];
      // Skip segments if either endpoint is not visible
      if (!from || !to) continue;

      const { distanceSq, t } = pixelDistanceToSegment(from.pixel, to.pixel, screenPoint);
      if (best && distanceSq >= best.distanceSq) continue;

      // Interpolation by from and to in rim
      const nearestPointToCursor = {
        x: from.point.x + t * (to.point.x - from.point.x),
        y: from.point.y + t * (to.point.y - from.point.y),
        z: (from.point.z ?? 0) + t * ((to.point.z ?? 0) - (from.point.z ?? 0)),
      };
      best = {
        distanceSq,
        point: this.snapToRim(nearestPointToCursor, centerArr, radius, normalAxis),
      };
    }

    if (!best || !isWithinPickRadius(best.distanceSq)) return null;

    const world = logicalToWorld(best.point, viewport);
    return {
      x: best.point.x,
      y: best.point.y,
      z: best.point.z ?? 0,
      // World-space ray depth, the same measure Point3D and Graph3D report
      distance: worldRay.origin.distanceTo(scratchWorld.set(world.x, world.y, world.z)),
    };
  }

  // Return a point interpolated between two samples sits slightly inside the circle
  private snapToRim(
    point: IProjection,
    centerArr: number[],
    radius: number,
    normalAxis: number,
  ): IProjection {
    const offset = [point.x - centerArr[0], point.y - centerArr[1], (point.z ?? 0) - centerArr[2]];
    offset[normalAxis] = 0;
    const length = Math.hypot(offset[0], offset[1], offset[2]);
    if (length === 0) return point;

    const k = radius / length;
    return {
      x: centerArr[0] + offset[0] * k,
      y: centerArr[1] + offset[1] * k,
      z: centerArr[2] + offset[2] * k,
    };
  }

  // Find where the ray intersects the circle's plane, then project the result onto the rim
  //  Skipped at steep viewing angles where the intersection becomes unreliable
  private rimAlongRay(params: any, worldRay: THREE.Ray, viewport: Viewport): IProjection | null {
    const { center, radius, normalAxis = 2 } = params ?? {};
    if (!center || radius === undefined) return null;

    const ray = worldRayToLogical(worldRay, viewport);
    const origin = [ray.origin.x, ray.origin.y, ray.origin.z];
    const direction = [ray.direction.x, ray.direction.y, ray.direction.z];
    const planeConstant = [center.x, center.y, center.z ?? 0][normalAxis];

    const denominator = direction[normalAxis];
    // Skip nearly parallel rays to avoid unstable intersections at edge-on viewing angles
    if (Math.abs(denominator) < 1e-6) return null;

    const t = (planeConstant - origin[normalAxis]) / denominator;
    if (t < 0) return null;

    return this.rimOf(
      params,
      origin[0] + direction[0] * t,
      origin[1] + direction[1] * t,
      origin[2] + direction[2] * t,
    );
  }

  // Closest point on the circle's rim, found along the in-plane ray from the centre
  private rimOf(params: any, px: number, py: number, pz: number): IOnRim | null {
    const { center, radius, normalAxis = 2 } = params ?? {};
    if (!center || radius === undefined) return null;

    const projectedDirection = [px - center.x, py - center.y, pz - center.z];
    projectedDirection[normalAxis] = 0;
    const distToCenter = Math.hypot(
      projectedDirection[0],
      projectedDirection[1],
      projectedDirection[2],
    );

    const closestRimPoint = [center.x, center.y, center.z];
    if (distToCenter === 0) {
      // Query projects exactly onto the center — pick a stable in-plane direction
      closestRimPoint[(normalAxis + 1) % 3] += radius;
    } else {
      const scale = radius / distToCenter;
      for (let i = 0; i < 3; i++) closestRimPoint[i] += projectedDirection[i] * scale;
    }

    const distanceToRim = Math.hypot(
      px - closestRimPoint[0],
      py - closestRimPoint[1],
      pz - closestRimPoint[2],
    );
    return {
      x: closestRimPoint[0],
      y: closestRimPoint[1],
      z: closestRimPoint[2],
      distance: distanceToRim,
    };
  }
}
