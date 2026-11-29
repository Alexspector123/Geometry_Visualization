import { IRoot } from '../interface';
import { byXThenY, clampToLineExtent, EPS } from '../shared';

export const intersectLineCircle = (line: any, circle: any): IRoot[] => {
  const { a, b, c } = line;
  const { center, radius } = circle;
  const normalSquare = a * a + b * b;
  if (normalSquare < EPS) return [];

  // Foot of the perpendicular from the centre onto the line
  const fx = (b * (b * center.x - a * center.y) - a * c) / normalSquare;
  const fy = (a * (a * center.y - b * center.x) - b * c) / normalSquare;

  const distanceSquare = (center.x - fx) ** 2 + (center.y - fy) ** 2;
  const radiusSquare = radius * radius;
  if (distanceSquare > radiusSquare + EPS) return [];

  const halfChord = Math.sqrt(Math.max(radiusSquare - distanceSquare, 0));
  const dirLen = Math.sqrt(normalSquare);
  const ux = -b / dirLen;
  const uy = a / dirLen;

  const roots =
    halfChord < EPS
      ? [{ x: fx, y: fy }]
      : [
          { x: fx + ux * halfChord, y: fy + uy * halfChord },
          { x: fx - ux * halfChord, y: fy - uy * halfChord },
        ];

  return clampToLineExtent(roots, line).sort(byXThenY);
};
