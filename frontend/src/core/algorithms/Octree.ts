import { Interval } from '../math/Interval';

export class OctreeNode {
  public children: OctreeNode[] = [];
  public isLeaf: boolean = true;

  constructor(
    public x: number,
    public y: number,
    public z: number,
    public size: number,
    public depth: number,
    public parent: OctreeNode | null = null,
  ) {}

  subdivide(): OctreeNode[] {
    this.isLeaf = false;
    const s = this.size / 2;
    const d = this.depth + 1;

    for (let i = 0; i < 8; i++) {
      // i=0: (0,0,0), i=1: (1,0,0), i=2: (0,1,0), ..., i=7: (1,1,1)
      const nx = this.x + (i & 1 ? s : 0);
      const ny = this.y + (i & 2 ? s : 0);
      const nz = this.z + (i & 4 ? s : 0);

      this.children.push(new OctreeNode(nx, ny, nz, s, d, this));
    }
    return this.children;
  }
  getIntervals() {
    return {
      x: new Interval(this.x, this.x + this.size),
      y: new Interval(this.y, this.y + this.size),
      z: new Interval(this.z, this.z + this.size),
    };
  }
}
