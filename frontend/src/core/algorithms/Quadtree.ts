import { Interval } from '@/core/math/Interval';

export class QuadNode {
  public children: QuadNode[] = [];

  constructor(
    public x: number,
    public y: number,
    public size: number,
    public depth: number,
  ) {}

  shouldSubdivide(compiledF: any): boolean {
    const xInterval = new Interval(this.x, this.x + this.size);
    const yInterval = new Interval(this.y, this.y + this.size);

    try {
      const res = compiledF.evaluate({ x: xInterval, y: yInterval });
      const min = res instanceof Interval ? res.min : res;
      const max = res instanceof Interval ? res.max : res;

      return !(min > 0 || max < 0);
    } catch (e) {
      return false;
    }
  }

  subdivide(): QuadNode[] {
    const s = this.size / 2;
    const d = this.depth + 1;
    this.children = [
      new QuadNode(this.x, this.y, s, d), // BL
      new QuadNode(this.x + s, this.y, s, d), // BR
      new QuadNode(this.x, this.y + s, s, d), // TL
      new QuadNode(this.x + s, this.y + s, s, d), // TR
    ];
    return this.children;
  }

  findLeaf(targetX: number, targetY: number): QuadNode | null {
    if (
      targetX < this.x ||
      targetX > this.x + this.size ||
      targetY < this.y ||
      targetY > this.y + this.size
    ) {
      return null;
    }

    if (this.children.length === 0) {
      return this;
    }

    for (const child of this.children) {
      const found = child.findLeaf(targetX, targetY);
      if (found) return found;
    }

    return null;
  }
}
