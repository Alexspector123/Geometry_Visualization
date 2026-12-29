import * as THREE from 'three';
import type { LabelRef } from '../LabelPool';

export const BOX_WORLD_SIZE = 20;
export const BOX_HALF = BOX_WORLD_SIZE / 2;
export const AXIS_RADIUS = 0.1;
export const MAX_LABELS = 24;
export const LABEL_SIZE = 0.7;
export const LABEL_OFFSET = 0.8;

// Bounds on a typed range
export const MIN_SPAN = 1e-3;
export const MAX_SPAN = 1e6;

export const PLOT_VIEW_OFFSET = { x: 0, y: 0.08 };

export const roundNum = (num: number) => Math.round(num * 1000000) / 1000000;

export function calcNiceStep(zoom: number, targetPixelSpacing = 80): number {
  const targetWorldSpacing = targetPixelSpacing / zoom;
  const power = Math.pow(10, Math.floor(Math.log10(Math.max(targetWorldSpacing, 1e-10))));
  const normalized = targetWorldSpacing / power;
  if (normalized > 5) return 10 * power;
  if (normalized > 2) return 5 * power;
  if (normalized > 1) return 2 * power;
  return power;
}

export const CLIP_PLANES = [
  new THREE.Plane(new THREE.Vector3(1, 0, 0), BOX_HALF),
  new THREE.Plane(new THREE.Vector3(-1, 0, 0), BOX_HALF),
  new THREE.Plane(new THREE.Vector3(0, 1, 0), BOX_HALF),
  new THREE.Plane(new THREE.Vector3(0, -1, 0), BOX_HALF),
  new THREE.Plane(new THREE.Vector3(0, 0, 1), BOX_HALF),
  new THREE.Plane(new THREE.Vector3(0, 0, -1), BOX_HALF),
];

export const makeLabelRef = (): LabelRef => ({
  groupRef: { current: null },
  textRef: { current: null },
});

export function updateAxis(
  pool: LabelRef[],
  start: number,
  end: number,
  step: number,
  fontSize: number,
  offset: number,
  pos: (v: number, o: number) => [number, number, number],
) {
  let index = 0;
  for (let v = start; v <= end + step * 0.01 && index < MAX_LABELS; v += step) {
    if (Math.abs(v) < step * 0.01) continue;
    const { groupRef, textRef } = pool[index];
    const group = groupRef.current;
    if (group) {
      group.visible = true;
      const [px, py, pz] = pos(v, offset);
      group.position.set(px, py, pz);
    }
    const text = textRef.current;
    if (text) {
      text.fontSize = fontSize;
      if (text.text !== undefined) text.text = String(roundNum(v));
    }
    index++;
  }
  for (; index < MAX_LABELS; index++) {
    const group = pool[index].groupRef.current;
    if (group) group.visible = false;
  }
}
