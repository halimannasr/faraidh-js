/**
 * Minimal immutable fraction type, so shares stay exact (no floating-point drift).
 */
export function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function lcm(a, b) {
  return (a / gcd(a, b)) * b;
}

export class Fraction {
  constructor(n, d = 1) {
    if (!Number.isInteger(n) || !Number.isInteger(d)) {
      throw new TypeError('Fraction parts must be integers');
    }
    if (d === 0) throw new RangeError('Denominator cannot be zero');
    if (d < 0) {
      n = -n;
      d = -d;
    }
    const g = gcd(n, d) || 1;
    this.n = n / g;
    this.d = d / g;
    Object.freeze(this);
  }

  static from(x) {
    return x instanceof Fraction ? x : new Fraction(x);
  }

  add(o) {
    o = Fraction.from(o);
    return new Fraction(this.n * o.d + o.n * this.d, this.d * o.d);
  }

  sub(o) {
    o = Fraction.from(o);
    return new Fraction(this.n * o.d - o.n * this.d, this.d * o.d);
  }

  mul(o) {
    o = Fraction.from(o);
    return new Fraction(this.n * o.n, this.d * o.d);
  }

  div(o) {
    o = Fraction.from(o);
    return new Fraction(this.n * o.d, this.d * o.n);
  }

  compare(o) {
    o = Fraction.from(o);
    return this.n * o.d - o.n * this.d;
  }

  isZero() {
    return this.n === 0;
  }

  valueOf() {
    return this.n / this.d;
  }

  toString() {
    return this.d === 1 ? String(this.n) : `${this.n}/${this.d}`;
  }
}

export const sum = (list) => list.reduce((acc, f) => acc.add(f), new Fraction(0));
