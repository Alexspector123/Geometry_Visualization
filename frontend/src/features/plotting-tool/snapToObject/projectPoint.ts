import { customMath } from '@/util';

export const projectPointToElement = (
  point: { x: number; y: number; z: number },
  parentParams: any,
) => {
  const { type, a, b, c, center, radius, isInfinite, p1, p2 } = parentParams;

  switch (type) {
    case 'LINE': {
      // Point on ax + by + c = 0
      const denominator = a * a + b * b;
      if (denominator === 0) return point;

      const x = (b * (b * point.x - a * point.y) - a * c) / denominator;
      const y = (a * (a * point.y - b * point.x) - b * c) / denominator;

      if (!isInfinite && p1 && p2) {
        const t =
          ((x - p1.x) * (p2.x - p1.x) + (y - p1.y) * (p2.y - p1.y)) /
          ((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
        const clampedT = Math.max(0, Math.min(1, t));
        return {
          x: p1.x + clampedT * (p2.x - p1.x),
          y: p1.y + clampedT * (p2.y - p1.y),
          z: 0,
        };
      }
      return { x, y, z: 0 };
    }

    case 'CIRCLE': {
      // Center + Vector(Center->Point).normalize() * Radius
      const dx = point.x - center.x;
      const dy = point.y - center.y;
      const dist = Math.hypot(dx, dy);

      if (dist === 0) return { x: center.x + radius, y: center.y, z: 0 };

      return {
        x: center.x + (dx / dist) * radius,
        y: center.y + (dy / dist) * radius,
        z: 0,
      };
    }

    case 'GRAPH': {
      // parentParams is the AST Node of function
      if (!parentParams) return point;

      return projectPointToGraph(point, parentParams);
    }

    default:
      return point;
  }
};

export const projectPointToGraph = (
  point: { x: number; y: number; z: number },
  node: any, // AST Node từ math.js
  iterations: number = 5,
) => {
  let curr = { ...point };

  const symbols = node.filter((n: any) => n.isSymbolNode).map((s: any) => s.name);
  const is3D = symbols.includes('z');

  try {
    for (let i = 0; i < iterations; i++) {
      const scope: any = { x: curr.x, y: curr.y };
      if (is3D) scope.z = curr.z;

      //  f(P) = scope
      const val = node.evaluate(scope);

      // Vector Gradient: ∇f = (df/dx, df/dy, df/dz)
      const dfx = customMath.derivative(node, 'x').evaluate(scope);
      const dfy = customMath.derivative(node, 'y').evaluate(scope);
      const dfz = is3D ? customMath.derivative(node, 'z').evaluate(scope) : 0;

      const gradMagSq = dfx * dfx + dfy * dfy + dfz * dfz;

      // Divide to 0 case
      if (gradMagSq < 1e-12) break;

      // Newton-Raphson: P_new = P_old - (f(P) / |∇f|^2) * ∇f
      curr.x -= (val * dfx) / gradMagSq;
      curr.y -= (val * dfy) / gradMagSq;
      if (is3D) curr.z -= (val * dfz) / gradMagSq;

      if (Math.abs(val) < 1e-8) break;
    }
  } catch (error) {
    console.error('Error calculate Gradient in Graph:', error);
  }

  return is3D ? curr : { ...curr, z: 0 };
};
