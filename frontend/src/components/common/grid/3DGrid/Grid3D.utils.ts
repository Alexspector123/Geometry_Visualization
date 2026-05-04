import * as THREE from 'three';

export const BOX_WORLD_SIZE = 18;
export const BOX_HALF = BOX_WORLD_SIZE / 2;
export const MAX_LABELS = 24;
export const AXIS_RADIUS = 0.1;
export const LABEL_SIZE = 0.7;
export const LABEL_OFFSET = 0.8;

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

export type LabelRef = {
  groupRef: React.RefObject<THREE.Group | null>;
  textRef: React.RefObject<any>;
};

export const makeLabelRef = (): LabelRef => ({
  groupRef: { current: null },
  textRef: { current: null },
});

export function updateAxis(
  pool: LabelRef[],
  start: number,
  half: number,
  step: number,
  fontSize: number,
  offset: number,
  pos: (v: number, o: number) => [number, number, number],
) {
  let idx = 0;
  for (let v = start; v <= half + step * 0.01 && idx < MAX_LABELS; v += step) {
    if (Math.abs(v) < step * 0.01) continue;
    const { groupRef, textRef } = pool[idx];
    const g = groupRef.current;
    if (g) {
      g.visible = true;
      const [px, py, pz] = pos(v, offset);
      g.position.set(px, py, pz);
    }
    const t = textRef.current;
    if (t) {
      t.fontSize = fontSize;
      if (t.text !== undefined) t.text = String(roundNum(v));
    }
    idx++;
  }
  for (; idx < MAX_LABELS; idx++) {
    const g = pool[idx].groupRef.current;
    if (g) g.visible = false;
  }
}
