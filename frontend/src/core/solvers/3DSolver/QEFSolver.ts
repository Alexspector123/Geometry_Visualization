// QEFSolver.ts
import { IntersectionData, Vector3 } from './types';

export class QEFSolver {
  /**
   * Solves the Quadratic Error Function (QEF) to find the optimal vertex position
   * within a voxel, falling back to the center of mass if the matrix is singular
   * or the result falls outside the voxel bounds.
   */
  public static solve(
    intersections: IntersectionData[],
    nodeMin: Vector3,
    nodeSize: number,
  ): Vector3 {
    const massPoint = this.calculateCenterOfMass(intersections);

    // Formulate the normal equation A^T * A * x = A^T * b
    const matrixAta = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    const vectorAtb = [0, 0, 0];

    for (const { p, n } of intersections) {
      matrixAta[0] += n.x * n.x;
      matrixAta[1] += n.x * n.y;
      matrixAta[2] += n.x * n.z;
      matrixAta[4] += n.y * n.y;
      matrixAta[5] += n.y * n.z;
      matrixAta[8] += n.z * n.z;

      const d = n.x * p.x + n.y * p.y + n.z * p.z;
      vectorAtb[0] += n.x * d;
      vectorAtb[1] += n.y * d;
      vectorAtb[2] += n.z * d;
    }

    matrixAta[3] = matrixAta[1];
    matrixAta[6] = matrixAta[2];
    matrixAta[7] = matrixAta[5];

    const det = this.calculateDet3x3(matrixAta);
    if (Math.abs(det) < 1e-6) {
      return massPoint; // Degenerate matrix -> Fallback to Center of Mass
    }

    const qefPoint = this.solve3x3(matrixAta, vectorAtb, det);

    if (this.isPointOutsideBounds(qefPoint, nodeMin, nodeSize)) {
      return massPoint;
    }

    return qefPoint;
  }

  private static calculateCenterOfMass(intersections: IntersectionData[]): Vector3 {
    const total = intersections.length;
    const sum = intersections.reduce(
      (acc, curr) => ({
        x: acc.x + curr.p.x,
        y: acc.y + curr.p.y,
        z: acc.z + curr.p.z,
      }),
      { x: 0, y: 0, z: 0 },
    );

    return { x: sum.x / total, y: sum.y / total, z: sum.z / total };
  }

  // Calculates the determinant of a 3x3 matrix represented as a flat array
  private static calculateDet3x3(m: number[]): number {
    return (
      m[0] * (m[4] * m[8] - m[5] * m[7]) -
      m[1] * (m[3] * m[8] - m[5] * m[6]) +
      m[2] * (m[3] * m[7] - m[4] * m[6])
    );
  }

  // Solves the linear system A * x = b for a 3x3 matrix A and vector b using Cramers rule
  private static solve3x3(A: number[], b: number[], det: number): Vector3 {
    const invDet = 1.0 / det;

    const detX =
      b[0] * (A[4] * A[8] - A[5] * A[7]) -
      A[1] * (b[1] * A[8] - A[5] * b[2]) +
      A[2] * (b[1] * A[7] - A[4] * b[2]);
    const detY =
      A[0] * (b[1] * A[8] - A[5] * b[2]) -
      b[0] * (A[3] * A[8] - A[5] * A[6]) +
      A[2] * (A[3] * b[2] - b[1] * A[6]);
    const detZ =
      A[0] * (A[4] * b[2] - b[1] * A[7]) -
      A[1] * (A[3] * b[2] - b[1] * A[6]) +
      b[0] * (A[3] * A[7] - A[4] * A[6]);

    return { x: detX * invDet, y: detY * invDet, z: detZ * invDet };
  }

  // Checks if the given point is outside the bounds of the voxel defined by nodeMin and nodeSize, with a small epsilon tolerance
  private static isPointOutsideBounds(point: Vector3, min: Vector3, size: number): boolean {
    const EPSILON = 1e-4;
    return (
      point.x < min.x - EPSILON ||
      point.x > min.x + size + EPSILON ||
      point.y < min.y - EPSILON ||
      point.y > min.y + size + EPSILON ||
      point.z < min.z - EPSILON ||
      point.z > min.z + size + EPSILON
    );
  }
}
