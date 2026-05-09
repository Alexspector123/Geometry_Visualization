export enum IntervalStatus {
  CONTINUOUS = 0, // An toàn nhất
  DISCONTINUOUS = 1, // Có tiệm cận/đứt gãy
  UNDEFINED = 2, // Không xác định (NaN)
}

export class Interval {
  constructor(
    public min: number,
    public max: number,
    public status: IntervalStatus = IntervalStatus.CONTINUOUS,
  ) {}

  private static propagate(a: Interval, b: Interval): IntervalStatus {
    return Math.max(a.status, b.status);
  }

  static add(a: Interval, b: Interval) {
    return new Interval(a.min + b.min, a.max + b.max, this.propagate(a, b));
  }

  static sub(a: Interval, b: Interval) {
    return new Interval(a.min - b.max, a.max - b.min, this.propagate(a, b));
  }

  static mul(a: Interval, b: Interval) {
    const p = [a.min * b.min, a.min * b.max, a.max * b.min, a.max * b.max];
    return new Interval(Math.min(...p), Math.max(...p), this.propagate(a, b));
  }

  static div(a: Interval, b: Interval) {
    if (b.min <= 0 && b.max >= 0) {
      return new Interval(-1e10, 1e10, IntervalStatus.DISCONTINUOUS);
    }
    const p = [a.min / b.min, a.min / b.max, a.max / b.min, a.max / b.max];
    return new Interval(Math.min(...p), Math.max(...p), Math.max(a.status, b.status));
  }

  static pow(a: Interval, n: number) {
    if (n === 0) {
      return new Interval(1, 1);
    }
    if (n < 0) {
      const positivePower: Interval = Interval.pow(a, -n);
      return Interval.div(new Interval(1, 1), positivePower);
    }
    if (Number.isInteger(n)) {
      if (n % 2 === 1) {
        return new Interval(Math.pow(a.min, n), Math.pow(a.max, n));
      } else {
        if (a.min <= 0 && a.max >= 0) {
          return new Interval(0, Math.max(Math.pow(a.min, n), Math.pow(a.max, n)));
        } else if (a.max < 0) {
          return new Interval(Math.pow(a.max, n), Math.pow(a.min, n));
        } else {
          return new Interval(Math.pow(a.min, n), Math.pow(a.max, n));
        }
      }
    }
    if (a.max < 0) {
      return new Interval(NaN, NaN);
    }
    return new Interval(Math.pow(Math.max(0, a.min), n), Math.pow(a.max, n));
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
  static tan(a: Interval): Interval {
    const kMin = Math.floor((a.min - Math.PI / 2) / Math.PI);
    const kMax = Math.floor((a.max - Math.PI / 2) / Math.PI);
    if (kMin !== kMax) {
      return new Interval(-1e10, 1e10, IntervalStatus.DISCONTINUOUS);
    }
    return new Interval(Math.tan(a.min), Math.tan(a.max), a.status);
  }
  static sqrt(a: Interval): Interval {
    if (a.max < 0) return new Interval(NaN, NaN, IntervalStatus.UNDEFINED);

    let status = a.status;
    if (a.min < 0) status = IntervalStatus.DISCONTINUOUS;

    const minVal = a.min < 0 ? 0 : Math.sqrt(a.min);
    return new Interval(minVal, Math.sqrt(a.max), status);
  }
  static abs(a: Interval): Interval {
    if (a.min >= 0) return a;
    if (a.max <= 0) return new Interval(-a.max, -a.min);
    return new Interval(0, Math.max(-a.min, a.max));
  }
}
