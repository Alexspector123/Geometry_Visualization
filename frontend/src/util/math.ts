import { Interval } from '@/core/math/Interval';
import { all, create } from 'mathjs';

export const customMath = create(all);

customMath.import(
  {
    parenthesis: (a: any) => a,
    unaryPlus: (a: any) => a,
    unaryMinus: (a: any) => {
      if (a instanceof Interval) {
        return new Interval(-a.max, -a.min);
      }
      return -a;
    },
    add: (a: any, b: any) => {
      const valA = a === null || a === undefined ? 0 : a;
      const valB = b === null || b === undefined ? 0 : b;
      const ia = valA instanceof Interval ? valA : new Interval(Number(valA), Number(valA));
      const ib = valB instanceof Interval ? valB : new Interval(Number(valB), Number(valB));
      return Interval.add(ia, ib);
    },
    subtract: (a: any, b: any) => {
      const valA = a === null || a === undefined ? 0 : a;
      const valB = b === null || b === undefined ? 0 : b;
      const ia = valA instanceof Interval ? valA : new Interval(Number(valA), Number(valA));
      const ib = valB instanceof Interval ? valB : new Interval(Number(valB), Number(valB));
      return Interval.sub(ia, ib);
    },
    multiply: (a: any, b: any) => {
      const valA = a === null || a === undefined ? 0 : a;
      const valB = b === null || b === undefined ? 0 : b;
      const ia = valA instanceof Interval ? valA : new Interval(Number(valA), Number(valA));
      const ib = valB instanceof Interval ? valB : new Interval(Number(valB), Number(valB));
      return Interval.mul(ia, ib);
    },
    divide: (a: any, b: any) => {
      const valA = a === null || a === undefined ? 0 : a;
      const valB = b === null || b === undefined ? 0 : b;
      const ia = valA instanceof Interval ? valA : new Interval(Number(valA), Number(valA));
      const ib = valB instanceof Interval ? valB : new Interval(Number(valB), Number(valB));
      return Interval.div(ia, ib);
    },
    pow: (a: any, b: any) => {
      const exponent = typeof b === 'number' ? b : Number(b.toString());
      if (a instanceof Interval) {
        return Interval.pow(a, exponent);
      }
      return Math.pow(Number(a), exponent);
    },
    sin: (a: any) => (a instanceof Interval ? Interval.sin(a) : Math.sin(a)),
    cos: (a: any) => (a instanceof Interval ? Interval.cos(a) : Math.cos(a)),
    tan: (a: any) => (a instanceof Interval ? Interval.tan(a) : Math.tan(a)),
    sqrt: (a: any) => (a instanceof Interval ? Interval.sqrt(a) : Math.sqrt(a)),
    abs: (a: any) =>
      a instanceof Interval
        ? new Interval(
            a.min > 0 ? a.min : a.max < 0 ? -a.max : 0,
            Math.max(Math.abs(a.min), Math.abs(a.max)),
          )
        : Math.abs(a),
  },
  { override: true },
);
