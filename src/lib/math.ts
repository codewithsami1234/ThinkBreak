export type Fn = (x: number) => number;

/** Central-difference derivative. Error is O(h^2); fine for smooth functions. */
export function deriv(f: Fn, x: number, h = 1e-5): number {
  return (f(x + h) - f(x - h)) / (2 * h);
}

/** Composite Simpson's rule (n is forced even). Signed integral of f on [a,b]. */
export function simpson(f: Fn, a: number, b: number, n = 2000): number {
  if (a === b) return 0;
  const N = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / N;
  let s = f(a) + f(b);
  for (let i = 1; i < N; i++) s += f(a + i * h) * (i % 2 === 0 ? 2 : 4);
  return (s * h) / 3;
}

/** Total (unsigned) area between f and the x-axis. */
export function totalArea(f: Fn, a: number, b: number, n = 4000): number {
  return simpson((x) => Math.abs(f(x)), a, b, n);
}

export function sample(f: Fn, a: number, b: number, n = 240): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    const y = f(x);
    if (Number.isFinite(y)) out.push({ x, y });
  }
  return out;
}

export const approx = (a: number, b: number, tol = 1e-3) => Math.abs(a - b) <= tol;

export interface ExplorerFn {
  id: string;
  label: string;
  tex: string;
  f: Fn;
  /** exact derivative, used to cross-check the numeric one */
  df: Fn;
}

export const EXPLORER_FUNCTIONS: ExplorerFn[] = [
  { id: "square", label: "x²", tex: "f(x) = x²", f: (x) => x * x, df: (x) => 2 * x },
  { id: "cube", label: "x³", tex: "f(x) = x³", f: (x) => x ** 3, df: (x) => 3 * x * x },
  { id: "sin", label: "sin x", tex: "f(x) = sin x", f: Math.sin, df: Math.cos },
  { id: "abs", label: "|x|", tex: "f(x) = |x|", f: Math.abs, df: (x) => (x === 0 ? NaN : Math.sign(x)) },
  { id: "line", label: "x − 1", tex: "f(x) = x − 1", f: (x) => x - 1, df: () => 1 },
];

/** One-sided difference quotients at x (h small). Equal only if f is differentiable at x. */
export function oneSided(f: Fn, x: number, h = 1e-6) {
  return { left: (f(x) - f(x - h)) / h, right: (f(x + h) - f(x)) / h };
}

/** Tangent line y = m(x - x0) + f(x0). The slope m is a single number; the line's y-value varies with x. */
export function tangentLine(f: Fn, x0: number) {
  const m = deriv(f, x0);
  const y0 = f(x0);
  return { m, y0, at: (x: number) => m * (x - x0) + y0 };
}

export interface ProductParts { fg: number; trueD: number; wrong: number; term1: number; term2: number; correct: number }
/** All quantities for the product-rule comparison at x. trueD is numeric, correct = f'g + fg', wrong = f'g'. */
export function productParts(f: Fn, g: Fn, x: number): ProductParts {
  const fp = deriv(f, x), gp = deriv(g, x);
  return { fg: f(x) * g(x), trueD: deriv((t) => f(t) * g(t), x), wrong: fp * gp, term1: fp * g(x), term2: f(x) * gp, correct: fp * g(x) + f(x) * gp };
}

export const PRODUCT_FACTORS: { id: string; label: string; f: Fn }[] = [
  { id: "x", label: "x", f: (x) => x },
  { id: "x2", label: "x²", f: (x) => x * x },
  { id: "x3", label: "x³", f: (x) => x ** 3 },
  { id: "sin", label: "sin x", f: Math.sin },
  { id: "x1", label: "x + 1", f: (x) => x + 1 },
];
