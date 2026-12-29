import type { IViewportData } from '@/components/common/grid/Grid';
import {
  clipSegmentToLogicalBounds,
  closestOnLineToRay,
  closestPointOnLine,
  INFINITE_LINE_BOUNDS,
  isWithinPickRadius,
  logicalPointToPixel,
  pixelDistanceToSegment,
  RAY_BOUNDS,
  SEGMENT_BOUNDS,
  worldRayToLogical,
} from '@/features/plotting-tool/hit/3DHandler/strategy/util';
import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';
import { logicalToWorld } from '@/util/viewportSpace';
import * as THREE from 'three';

interface IFoot extends IProjection {
  distance: number;
}

type Viewport = IViewportData | null | undefined;
type Renderer = { camera: THREE.Camera; gl: THREE.WebGLRenderer };

// How far a ray or infinite line is extended before being clipped to the box
const INFINITE_EXTENT = 4;

const scratchWorld = new THREE.Vector3();

export class Line3DHitStrategy implements IHitStrategy {
  priority = 10;
  readonly supportedTypes = ['LINE', 'SEGMENT', 'RAY', 'VECTOR'];
  readonly dimension = '3D' as const;
  private lines = new Map<string, any>();

  updateIndex(id: string, data: any) {
    this.lines.set(id, data);
  }

  removeFromIndex(id: string) {
    this.lines.delete(id);
  }

  collectCandidate(ctx: IHitContext, out: IHitResult[]) {
    const { renderer, screenPoint, ray, viewport } = ctx;
    if (!renderer || !screenPoint || !ray) return;

    const logicalRay = worldRayToLogical(ray, viewport);

    for (const [id, el] of this.lines.entries()) {
      const foot = this.pickOne(el, logicalRay, ray, viewport, screenPoint, renderer);
      if (!foot) continue;

      out.push({
        type: el.type,
        id,
        priority: this.priority,
        distance: foot.distance,
        data: { x: foot.x, y: foot.y, z: foot.z ?? 0 },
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
    const el = this.lines.get(ownerId);
    if (ray) {
      const onRay = this.closestToRay(el, worldRayToLogical(ray, viewport), viewport);
      if (onRay) return onRay;
    }
    return this.footOf(el, x, y, z);
  }

  // Get the visible span of the element, clipped to the viewport if needed
  private drawnSpan(el: any, viewport: Viewport): [IProjection, IProjection] | null {
    const params = el?.params;
    if (!params?.p1 || !params?.p2) return null;

    const { p1, p2 } = params;
    const subType = el.subType ?? params.subType;
    const isOpen = subType === 'RAY' || params.isInfinite;
    if (!isOpen) return [p1, p2];

    const direction = { x: p2.x - p1.x, y: p2.y - p1.y, z: (p2.z ?? 0) - (p1.z ?? 0) };
    const length = Math.hypot(direction.x, direction.y, direction.z);
    if (length === 0) return null;

    // Viewport width
    const span = viewport?.maxX != null ? viewport.maxX - viewport.minX : 0;
    const MaximumViewportReach =
      ((Number.isFinite(span) && span > 0 ? span : length) * INFINITE_EXTENT) / length;
    const alongPoint = (k: number): IProjection => ({
      x: p1.x + direction.x * k,
      y: p1.y + direction.y * k,
      z: (p1.z ?? 0) + direction.z * k,
    });

    const clippedSegment = clipSegmentToLogicalBounds(
      subType === 'RAY' ? p1 : alongPoint(-MaximumViewportReach),
      alongPoint(MaximumViewportReach),
      viewport,
    );
    return clippedSegment
      ? [clippedSegment[0] as IProjection, clippedSegment[1] as IProjection]
      : null;
  }

  // Closest point on the drawn span to the ray
  // The span is already trimmed makes the parameter runs over it as a plain segment
  private closestToRay(el: any, logicalRay: THREE.Ray, viewport: Viewport): IProjection | null {
    const span = this.drawnSpan(el, viewport);
    if (!span) return null;

    const closest = closestOnLineToRay(logicalRay, span[0], span[1], SEGMENT_BOUNDS);
    return closest ? { x: closest.point.x, y: closest.point.y, z: closest.point.z ?? 0 } : null;
  }

  private pickOne(
    el: any,
    logicalRay: THREE.Ray,
    worldRay: THREE.Ray,
    viewport: Viewport,
    screenPoint: { x: number; y: number },
    renderer: Renderer,
  ): IFoot | null {
    const span = this.drawnSpan(el, viewport);
    if (!span) return null;

    const [a, b] = span;
    const closest = closestOnLineToRay(logicalRay, a, b, SEGMENT_BOUNDS);
    // Near-parallel ray and line have no stable closest approach
    // Fall back to the nearest spot along the span measured on screen
    const candidate = closest?.point ?? this.screenNearest(a, b, viewport, screenPoint, renderer);
    if (!candidate) return null;

    const pixel = logicalPointToPixel(candidate, viewport, renderer);
    if (!pixel) return null;

    const dx = pixel.x - screenPoint.x;
    const dy = pixel.y - screenPoint.y;
    if (!isWithinPickRadius(dx * dx + dy * dy)) return null;

    const world = logicalToWorld(candidate, viewport);
    return {
      x: candidate.x,
      y: candidate.y,
      z: candidate.z ?? 0,
      // World-space ray depth, the same measure Point3D and Graph3D report
      distance: worldRay.origin.distanceTo(scratchWorld.set(world.x, world.y, world.z)),
    };
  }

  private screenNearest(
    a: IProjection,
    b: IProjection,
    viewport: Viewport,
    screenPoint: { x: number; y: number },
    renderer: Renderer,
  ): IProjection | null {
    const pointA = logicalPointToPixel(a, viewport, renderer);
    const pointB = logicalPointToPixel(b, viewport, renderer);
    if (!pointA || !pointB) return null;

    const { t } = pixelDistanceToSegment(pointA, pointB, screenPoint);
    return {
      x: a.x + t * (b.x - a.x),
      y: a.y + t * (b.y - a.y),
      z: (a.z ?? 0) + t * ((b.z ?? 0) - (a.z ?? 0)),
    };
  }

  // Foot of the perpendicular from a logical point onto the element
  private footOf(el: any, px: number, py: number, pz: number): IFoot | null {
    const params = el?.params;
    if (!params?.p1 || !params?.p2) return null;

    const { p1, p2 } = params;
    const subType = el.subType ?? params.subType;
    const bounds =
      subType === 'RAY' ? RAY_BOUNDS : params.isInfinite ? INFINITE_LINE_BOUNDS : SEGMENT_BOUNDS;

    const closest = closestPointOnLine(px, py, pz, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z, bounds);
    return { x: closest.x, y: closest.y, z: closest.z, distance: Math.sqrt(closest.distanceSq) };
  }
}
