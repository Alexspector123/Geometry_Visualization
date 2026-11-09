import * as THREE from 'three';

export interface IMeshData {
  verticePositions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
}

export interface IMeshChunk extends IMeshData {
  chunkIndex: number;
}

export class Meshing {
  // Calculate the isocontour lines for a given function f(x,y) = 0 using Marching Squares.
  private static lerp2D(
    p1: [number, number],
    p2: [number, number],
    v1: number,
    v2: number,
  ): THREE.Vector3 {
    // Linear Interpolation: t = (isovalue - v1) / (v2 - v1)
    if (Math.abs(v2 - v1) < 1e-10) {
      return new THREE.Vector3((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, 0);
    }
    const t = -v1 / (v2 - v1);
    return new THREE.Vector3(p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1]), 0);
  }

  static marchingSquare(
    values: number[],
    x: number,
    y: number,
    s: number,
    lines: [THREE.Vector3, THREE.Vector3][],
  ) {
    const [v0, v1, v2, v3] = values;
    let state = 0;
    if (v0 > 0) state |= 1; // BL
    if (v1 > 0) state |= 2; // BR
    if (v2 > 0) state |= 4; // TR
    if (v3 > 0) state |= 8; // TL

    // Coordinate
    const p0: [number, number] = [x, y];
    const p1: [number, number] = [x + s, y];
    const p2: [number, number] = [x + s, y + s];
    const p3: [number, number] = [x, y + s];

    const bottom = () => this.lerp2D(p0, p1, v0, v1);
    const right = () => this.lerp2D(p1, p2, v1, v2);
    const top = () => this.lerp2D(p2, p3, v2, v3);
    const left = () => this.lerp2D(p3, p0, v3, v0);

    if (state === 0 || state === 15) return;
    if (state === 1 || state === 14) lines.push([left(), bottom()]);
    if (state === 2 || state === 13) lines.push([bottom(), right()]);
    if (state === 3 || state === 12) lines.push([left(), right()]);
    if (state === 4 || state === 11) lines.push([top(), right()]);
    if (state === 6 || state === 9) lines.push([bottom(), top()]);
    if (state === 7 || state === 8) lines.push([left(), top()]);
    if (state === 5) lines.push([left(), top()], [bottom(), right()]);
    if (state === 10) lines.push([left(), bottom()], [top(), right()]);
  }
}
