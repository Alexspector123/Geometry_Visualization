export class SpatialHash<T extends { id: string }> {
  private cells = new Map<string, T[]>();
  constructor(private cellSize: number = 0.5) {}

  private key(x: number, y: number) {
    return `${Math.floor(x / this.cellSize)},${Math.floor(y / this.cellSize)}`;
  }

  insert(x: number, y: number, item: T) {
    const k = this.key(x, y);
    if (!this.cells.has(k)) this.cells.set(k, []);
    this.cells.get(k)!.push(item);
  }

  remove(id: string) {
    for (const [key, items] of this.cells.entries()) {
      const filtered = items.filter((i) => i.id !== id);
      if (filtered.length === 0) this.cells.delete(key);
      else this.cells.set(key, filtered);
    }
  }

  query(x: number, y: number, radius: number): T[] {
    const results: T[] = [];
    const r = Math.ceil(radius / this.cellSize);
    const centerX = Math.floor(x / this.cellSize);
    const centerY = Math.floor(y / this.cellSize);

    for (let dx = -r; dx <= r; dx++) {
      for (let dy = -r; dy <= r; dy++) {
        const cell = this.cells.get(`${centerX + dx},${centerY + dy}`);
        if (cell) results.push(...cell);
      }
    }
    return results;
  }
}
