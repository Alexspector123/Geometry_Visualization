// ImplicitEvaluator.ts
import { Interval } from '@/core/math';
import { customMath } from '@/util/math';
import { Vector3 } from './types';

export class ImplicitEvaluator {
  private compiledFunction: any; // Type depends on customMath library

  // Pre-allocated scopes to prevent GC pauses
  private readonly intervalScope = {
    x: new Interval(0, 0),
    y: new Interval(0, 0),
    z: new Interval(0, 0),
  };
  // For point evaluate, we can reuse the same object since it's only used for one evaluation at a time
  private readonly pointScope = { x: 0, y: 0, z: 0 };

  constructor(expression: string) {
    const ast = customMath.parse(expression);
    this.compiledFunction = ast.compile();
  }
  public evaluateInterval(min: Vector3, size: number): Interval | number {
    try {
      this.intervalScope.x.min = min.x;
      this.intervalScope.x.max = min.x + size;
      this.intervalScope.y.min = min.y;
      this.intervalScope.y.max = min.y + size;
      this.intervalScope.z.min = min.z;
      this.intervalScope.z.max = min.z + size;
      return this.compiledFunction.evaluate(this.intervalScope);
    } catch {
      return new Interval(-Infinity, Infinity);
    }
  }
  public evaluatePoint(x: number, y: number, z: number): number {
    this.pointScope.x = x;
    this.pointScope.y = y;
    this.pointScope.z = z;
    const result = this.compiledFunction.evaluate(this.pointScope);
    return result?.min !== undefined ? result.min : (result as number);
  }
  public calculateNormal(x: number, y: number, z: number): Vector3 {
    const EPSILON = 0.001;
    const dx = this.evaluatePoint(x + EPSILON, y, z) - this.evaluatePoint(x - EPSILON, y, z);
    const dy = this.evaluatePoint(x, y + EPSILON, z) - this.evaluatePoint(x, y - EPSILON, z);
    const dz = this.evaluatePoint(x, y, z + EPSILON) - this.evaluatePoint(x, y, z - EPSILON);

    const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (length === 0) return { x: 0, y: 1, z: 0 };
    return { x: dx / length, y: dy / length, z: dz / length };
  }
  public findIntersectionBinary(p1: Vector3, p2: Vector3, v1: number, iterations = 8): Vector3 {
    const sign1 = Math.sign(v1);
    let { x: lx, y: ly, z: lz } = p1;
    let { x: rx, y: ry, z: rz } = p2;

    for (let i = 0; i < iterations; i++) {
      const mx = (lx + rx) * 0.5,
        my = (ly + ry) * 0.5,
        mz = (lz + rz) * 0.5;
      const vMid = this.evaluatePoint(mx, my, mz);

      if (Math.sign(vMid) === sign1) {
        lx = mx;
        ly = my;
        lz = mz;
      } else {
        rx = mx;
        ry = my;
        rz = mz;
      }
    }
    return { x: (lx + rx) * 0.5, y: (ly + ry) * 0.5, z: (lz + rz) * 0.5 };
  }
}
