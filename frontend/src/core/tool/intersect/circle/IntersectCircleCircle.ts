import { IRoot } from '../interface';
import { byXThenY, EPS } from '../shared';

export const intersectCircleCircle = (circleA: any, circleB: any): IRoot[] => {
  const dx = circleB.center.x - circleA.center.x;
  const dy = circleB.center.y - circleA.center.y;
  const distanceSquare = dx * dx + dy * dy;
  const distance = Math.sqrt(distanceSquare);
  if (distance < EPS) return []; // concentric: no finite radical line

  const { radius: r1 } = circleA;
  const { radius: r2 } = circleB;
  if (distance > r1 + r2 + EPS || distance < Math.abs(r1 - r2) - EPS) return [];

  // Distance along the center line
  const a = (distanceSquare + r1 * r1 - r2 * r2) / (2 * distance);
  const halfChord = Math.sqrt(Math.max(r1 * r1 - a * a, 0));

  const midpointX = circleA.center.x + (a * dx) / distance;
  const midpointY = circleA.center.y + (a * dy) / distance;

  if (halfChord < EPS) return [{ x: midpointX, y: midpointY }];

  // Orthogonal unit vector
  const ox = -dy / distance;
  const oy = dx / distance;

  return [
    { x: midpointX + ox * halfChord, y: midpointY + oy * halfChord },
    { x: midpointX - ox * halfChord, y: midpointY - oy * halfChord },
  ].sort(byXThenY);
};
