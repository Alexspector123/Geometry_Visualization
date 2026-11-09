export class Interval {
  constructor(
    public min: number,
    public max: number,
  ) {}

  static add(a: Interval, b: Interval) {
    return new Interval(a.min + b.min, a.max + b.max);
  }

  static sub(a: Interval, b: Interval) {
    return new Interval(a.min - b.max, a.max - b.min);
  }

  static mul(a: Interval, b: Interval) {
    const p = [a.min * b.min, a.min * b.max, a.max * b.min, a.max * b.max];
    return new Interval(Math.min(...p), Math.max(...p));
  }

  static div(a: Interval, b: Interval) {
    if (b.min <= 0 && b.max >= 0) return new Interval(-1e10, 1e10); // [0,0] infinity
    const p = [a.min / b.min, a.min / b.max, a.max / b.min, a.max / b.max];
    return new Interval(Math.min(...p), Math.max(...p));
  }

  static pow(a: Interval, n: number) {
    if (n % 2 === 1) {
      const vals = [Math.pow(a.min, n), Math.pow(a.max, n)];
      return new Interval(Math.min(...vals), Math.max(...vals));
    } else {
      let min = 0;
      if (a.min > 0) min = Math.pow(a.min, n);
      else if (a.max < 0) min = Math.pow(a.max, n);
      else min = 0;

      return new Interval(min, Math.max(Math.pow(a.min, n), Math.pow(a.max, n)));
    }
  }
  static sin(a: Interval): Interval {
    // Sin limit range [-1, 1]
    if (a.max - a.min >= 2 * Math.PI) return new Interval(-1, 1);

    const values = [Math.sin(a.min), Math.sin(a.max)];
    // Find point in k*PI/2 in [min, max]
    for (let k = Math.ceil(a.min / (Math.PI / 2)); k <= Math.floor(a.max / (Math.PI / 2)); k++) {
      values.push(Math.sin((k * Math.PI) / 2));
    }
    return new Interval(Math.min(...values), Math.max(...values));
  }
  static cos(a: Interval): Interval {
    // Cos limit range [-1, 1]
    if (a.max - a.min >= 2 * Math.PI) return new Interval(-1, 1);

    const values = [Math.cos(a.min), Math.cos(a.max)];
    // Find point in k*PI/2 in [min, max]
    for (let k = Math.ceil(a.min / (Math.PI / 2)); k <= Math.floor(a.max / (Math.PI / 2)); k++) {
      values.push(Math.cos((k * Math.PI) / 2));
    }
    return new Interval(Math.min(...values), Math.max(...values));
  }
}
