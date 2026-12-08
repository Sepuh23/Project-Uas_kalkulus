import { compile, derivative, parse, simplify } from 'mathjs';

export interface CompiledMathFn {
  raw: string;
  normalized: string;
  latex: string;
  dfLatex: string | null;
  ddfLatex: string | null;
  isSymbolicDf: boolean;
  evalF: (x: number) => number;
  evalDf: (x: number) => number;
  evalDdf: (x: number) => number;
  error: string | null;
}

export function normalizeExpression(input: string): string {
  return input
    .trim()
    .replace(/−|–/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/∞/g, 'Infinity')
    .replace(/√\s*\(/g, 'sqrt(')
    .replace(/√([a-zA-Z0-9]+)/g, 'sqrt($1)')
    .replace(/\bln\s*\(/g, 'log(');
}

function safeEvalNumber(evaluator: (scope: { x: number }) => unknown, x: number): number {
  try {
    const res = evaluator({ x });
    if (typeof res === 'number') {
      return Number.isFinite(res) ? res : NaN;
    }
    if (res && typeof res === 'object' && 're' in res && 'im' in res) {
      const c = res as { re: number; im: number };
      if (Math.abs(c.im) < 1e-9 && Number.isFinite(c.re)) return c.re;
      return NaN;
    }
    return NaN;
  } catch {
    return NaN;
  }
}

const COMPILE_CACHE_LIMIT = 120;
const compileCache = new Map<string, CompiledMathFn>();

export function compileMathExpression(raw: string): CompiledMathFn {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      raw,
      normalized: '',
      latex: '',
      dfLatex: null,
      ddfLatex: null,
      isSymbolicDf: false,
      evalF: () => NaN,
      evalDf: () => NaN,
      evalDdf: () => NaN,
      error: 'Masukkan ekspresi fungsi f(x), misalnya x^2 - 2*x atau sin(x)/x.',
    };
  }

  const cached = compileCache.get(trimmed);
  if (cached) return cached;

  const normalized = normalizeExpression(trimmed);
  try {
    const node = parse(normalized);
    const compiled = node.compile();
    const evalF = (x: number) => safeEvalNumber((s) => compiled.evaluate(s), x);

    // Quick sanity test to catch unknown variables
    const testVal = evalF(1.2345);
    const testVal2 = evalF(-0.731);
    if (Number.isNaN(testVal) && Number.isNaN(testVal2)) {
      // Check if an unknown symbol other than x/e/pi is used
      let unknownSym: string | null = null;
      node.traverse((n: unknown) => {
        const candidate = n as { isSymbolNode?: boolean; name?: string };
        if (candidate.isSymbolNode && candidate.name) {
          const allowed = new Set([
            'x', 'pi', 'e', 'Infinity', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot',
            'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'sqrt', 'cbrt', 'abs',
            'log', 'log10', 'exp', 'floor', 'ceil', 'round', 'sign',
          ]);
          if (!allowed.has(candidate.name)) unknownSym = candidate.name;
        }
      });
      if (unknownSym) {
        return {
          raw,
          normalized,
          latex: '',
          dfLatex: null,
          ddfLatex: null,
          isSymbolicDf: false,
          evalF: () => NaN,
          evalDf: () => NaN,
          evalDdf: () => NaN,
          error: `Variabel "${unknownSym}" tidak dikenal. Gunakan variabel x untuk grafik 2D.`,
        };
      }
    }

    let latex = node.toTex({ parenthesis: 'auto' });
    if (trimmed.includes('ln(')) {
      latex = latex.replace(/\\ln|\\log/g, '\\ln');
    }

    // Attempt symbolic first and second derivatives
    let dfLatex: string | null = null;
    let ddfLatex: string | null = null;
    let isSymbolicDf = false;

    const numDf = (x: number) => {
      const h = 1e-5;
      const y1 = evalF(x + h);
      const y0 = evalF(x - h);
      if (!Number.isFinite(y1) || !Number.isFinite(y0)) return NaN;
      return (y1 - y0) / (2 * h);
    };

    const numDdf = (x: number) => {
      const h = 1e-4;
      const yp = evalF(x + h);
      const yc = evalF(x);
      const ym = evalF(x - h);
      if (!Number.isFinite(yp) || !Number.isFinite(yc) || !Number.isFinite(ym)) return NaN;
      return (yp - 2 * yc + ym) / (h * h);
    };

    let evalDf = numDf;
    let evalDdf = numDdf;

    try {
      const d1 = simplify(derivative(node, 'x'));
      const d1Compiled = d1.compile();
      evalDf = (x: number) => safeEvalNumber((s) => d1Compiled.evaluate(s), x);
      dfLatex = d1.toTex({ parenthesis: 'auto' });
      isSymbolicDf = true;

      try {
        const d2 = simplify(derivative(d1, 'x'));
        const d2Compiled = d2.compile();
        evalDdf = (x: number) => safeEvalNumber((s) => d2Compiled.evaluate(s), x);
        ddfLatex = d2.toTex({ parenthesis: 'auto' });
      } catch {
        // Fallback numerical second derivative
      }
    } catch {
      // Fallback numerical first derivative (e.g., abs(x))
    }

    const result: CompiledMathFn = {
      raw,
      normalized,
      latex,
      dfLatex,
      ddfLatex,
      isSymbolicDf,
      evalF,
      evalDf,
      evalDdf,
      error: null,
    };

    if (compileCache.size >= COMPILE_CACHE_LIMIT) {
      const oldestKey = compileCache.keys().next().value;
      if (oldestKey !== undefined) compileCache.delete(oldestKey);
    }
    compileCache.set(trimmed, result);
    return result;
  } catch {
    return {
      raw,
      normalized,
      latex: '',
      dfLatex: null,
      ddfLatex: null,
      isSymbolicDf: false,
      evalF: () => NaN,
      evalDf: () => NaN,
      evalDdf: () => NaN,
      error: 'Sintaks ekspresi belum valid. Periksa tanda kurung atau operator (contoh: (x^2 - 4)/(x - 2)).',
    };
  }
}

export interface LimitAnalysis {
  leftLimit: number | 'inf' | '-inf' | 'dne';
  rightLimit: number | 'inf' | '-inf' | 'dne';
  twoSided: number | 'inf' | '-inf' | 'dne';
  fAtC: number;
  hasRemovableHole: boolean;
  hasJump: boolean;
  leftTable: Array<{ x: number; y: number }>;
  rightTable: Array<{ x: number; y: number }>;
}

function estimateOneSided(evalF: (x: number) => number, c: number, dir: -1 | 1): number | 'inf' | '-inf' | 'dne' {
  const hs = [1e-2, 1e-3, 1e-4, 1e-5, 1e-6];
  const vals = hs.map((h) => evalF(c + dir * h));
  const finite = vals.filter((v) => Number.isFinite(v));
  if (finite.length < 3) return 'dne';

  const last = finite[finite.length - 1];
  const prev = finite[finite.length - 2];
  const prev2 = finite[finite.length - 3];

  if (Math.abs(last) > 1e4 && Math.abs(last) > Math.abs(prev) * 2) {
    return last > 0 ? 'inf' : '-inf';
  }
  if (Math.abs(last - prev) < 1e-2 && Math.abs(prev - prev2) < 5e-2) {
    return last;
  }
  return 'dne';
}

export function analyzeLimit(fn: CompiledMathFn, c: number, delta: number): LimitAnalysis {
  const safeDelta = Math.max(0.01, Math.abs(delta));
  const leftSteps = [safeDelta, safeDelta * 0.25, safeDelta * 0.05];
  const rightSteps = [safeDelta * 0.05, safeDelta * 0.25, safeDelta];

  const leftTable = leftSteps.map((d) => ({ x: c - d, y: fn.evalF(c - d) }));
  const rightTable = rightSteps.map((d) => ({ x: c + d, y: fn.evalF(c + d) }));

  const leftLimit = estimateOneSided(fn.evalF, c, -1);
  const rightLimit = estimateOneSided(fn.evalF, c, 1);
  const fAtC = fn.evalF(c);

  let twoSided: number | 'inf' | '-inf' | 'dne' = 'dne';
  if (typeof leftLimit === 'number' && typeof rightLimit === 'number') {
    if (Math.abs(leftLimit - rightLimit) < 1e-2) {
      twoSided = (leftLimit + rightLimit) / 2;
    }
  } else if (leftLimit === rightLimit && (leftLimit === 'inf' || leftLimit === '-inf')) {
    twoSided = leftLimit;
  }

  const hasRemovableHole =
    typeof twoSided === 'number' &&
    (!Number.isFinite(fAtC) || Math.abs(fAtC - twoSided) > 1e-2);

  const hasJump =
    typeof leftLimit === 'number' &&
    typeof rightLimit === 'number' &&
    Math.abs(leftLimit - rightLimit) >= 1e-2;

  return {
    leftLimit,
    rightLimit,
    twoSided,
    fAtC,
    hasRemovableHole,
    hasJump,
    leftTable,
    rightTable,
  };
}

export interface CriticalFeature {
  x: number;
  y: number;
  kind: 'max' | 'min' | 'saddle' | 'inflection';
}

function bisectRoot(g: (x: number) => number, lo: number, hi: number): number | null {
  let a = lo;
  let b = hi;
  let fa = g(a);
  const fb = g(b);
  if (!Number.isFinite(fa) || !Number.isFinite(fb)) return null;
  if (Math.abs(fa) < 1e-8) return a;
  if (Math.abs(fb) < 1e-8) return b;
  if (fa * fb > 0) return null;

  for (let i = 0; i < 28; i++) {
    const mid = (a + b) / 2;
    const fm = g(mid);
    if (!Number.isFinite(fm)) return null;
    if (Math.abs(fm) < 1e-8) return mid;
    if (fa * fm <= 0) {
      b = mid;
    } else {
      a = mid;
      fa = fm;
    }
  }
  return (a + b) / 2;
}

export function detectChapter3Features(
  fn: CompiledMathFn,
  xMin: number,
  xMax: number
): CriticalFeature[] {
  const features: CriticalFeature[] = [];
  const samples = 240;
  const dx = (xMax - xMin) / samples;

  const pushUnique = (feat: CriticalFeature) => {
    if (!Number.isFinite(feat.y) || Math.abs(feat.y) > 1e4) return;
    if (!features.some((f) => f.kind === feat.kind && Math.abs(f.x - feat.x) < dx * 1.5)) {
      features.push(feat);
    }
  };

  let prevX = xMin;
  let prevDf = fn.evalDf(prevX);
  let prevDdf = fn.evalDdf(prevX);

  for (let i = 1; i <= samples; i++) {
    const x = xMin + i * dx;
    const df = fn.evalDf(x);
    const ddf = fn.evalDdf(x);

    // Critical point candidate (f' sign change)
    if (Number.isFinite(prevDf) && Number.isFinite(df) && Math.abs(df - prevDf) < 500) {
      if (prevDf * df <= 0 && (Math.abs(prevDf) > 1e-9 || Math.abs(df) > 1e-9)) {
        const root = bisectRoot(fn.evalDf, prevX, x);
        if (root !== null) {
          const y = fn.evalF(root);
          const leftSign = fn.evalDf(root - 1e-3);
          const rightSign = fn.evalDf(root + 1e-3);
          let kind: 'max' | 'min' | 'saddle' = 'saddle';
          if (leftSign > 0 && rightSign < 0) kind = 'max';
          else if (leftSign < 0 && rightSign > 0) kind = 'min';
          pushUnique({ x: root, y, kind });
        }
      }
    }

    // Inflection point candidate (f'' sign change)
    if (Number.isFinite(prevDdf) && Number.isFinite(ddf) && Math.abs(ddf - prevDdf) < 500) {
      if (prevDdf * ddf < 0) {
        const root = bisectRoot(fn.evalDdf, prevX, x);
        if (root !== null) {
          const y = fn.evalF(root);
          pushUnique({ x: root, y, kind: 'inflection' });
        }
      }
    }

    prevX = x;
    prevDf = df;
    prevDdf = ddf;
  }

  return features.slice(0, 12);
}

export interface NewtonStep {
  n: number;
  x: number;
  fx: number;
  dfx: number;
}

export function computeNewtonSteps(fn: CompiledMathFn, x0: number, steps: number): NewtonStep[] {
  const result: NewtonStep[] = [];
  let cur = x0;
  for (let i = 0; i <= steps; i++) {
    const fx = fn.evalF(cur);
    const dfx = fn.evalDf(cur);
    if (!Number.isFinite(fx) || !Number.isFinite(dfx)) break;
    result.push({ n: i, x: cur, fx, dfx });
    if (Math.abs(dfx) < 1e-8) break;
    const next = cur - fx / dfx;
    if (!Number.isFinite(next) || Math.abs(next) > 1e5) break;
    cur = next;
  }
  return result;
}

export type IntegralMethod = 'left' | 'right' | 'midpoint' | 'trapezoidal' | 'exact';

export function computeIntegralValue(
  evalF: (x: number) => number,
  a: number,
  b: number,
  n: number,
  method: IntegralMethod
): number {
  if (Math.abs(b - a) < 1e-10) return 0;
  if (method === 'exact') {
    const segs = 400;
    const h = (b - a) / segs;
    let sum = 0;
    const fa = evalF(a);
    const fb = evalF(b);
    sum += (Number.isFinite(fa) ? fa : 0) + (Number.isFinite(fb) ? fb : 0);
    for (let i = 1; i < segs; i++) {
      const y = evalF(a + i * h);
      if (Number.isFinite(y)) sum += (i % 2 === 0 ? 2 : 4) * y;
    }
    return (sum * h) / 3;
  }

  const safeN = Math.max(1, Math.min(100, Math.round(n)));
  const dx = (b - a) / safeN;
  let sum = 0;

  if (method === 'left') {
    for (let i = 0; i < safeN; i++) {
      const y = evalF(a + i * dx);
      if (Number.isFinite(y)) sum += y;
    }
    return sum * dx;
  }
  if (method === 'right') {
    for (let i = 1; i <= safeN; i++) {
      const y = evalF(a + i * dx);
      if (Number.isFinite(y)) sum += y;
    }
    return sum * dx;
  }
  if (method === 'midpoint') {
    for (let i = 0; i < safeN; i++) {
      const y = evalF(a + (i + 0.5) * dx);
      if (Number.isFinite(y)) sum += y;
    }
    return sum * dx;
  }
  // Trapezoidal
  const fa = evalF(a);
  const fb = evalF(b);
  sum = 0.5 * ((Number.isFinite(fa) ? fa : 0) + (Number.isFinite(fb) ? fb : 0));
  for (let i = 1; i < safeN; i++) {
    const y = evalF(a + i * dx);
    if (Number.isFinite(y)) sum += y;
  }
  return sum * dx;
}

/**
 * Verifies either numeric answers (accepting fractions/constants like "3/2", "pi/4", "sqrt(2)")
 * or symbolic answers in x (checking mathematical equivalence over sample points).
 */
export function verifyUserMathAnswer(
  userInput: string,
  expectedNumeric?: number,
  expectedExpr?: string,
  tolerance = 0.015
): boolean {
  const norm = normalizeExpression(userInput);
  if (!norm) return false;
  try {
    const userCompiled = compile(norm);
    if (expectedExpr) {
      const expCompiled = compile(normalizeExpression(expectedExpr));
      const testPoints = [-2.1, -0.7, 0.4, 1.3, 2.5, 3.2];
      let validCount = 0;
      for (const x of testPoints) {
        const u = safeEvalNumber((s) => userCompiled.evaluate(s), x);
        const e = safeEvalNumber((s) => expCompiled.evaluate(s), x);
        if (Number.isFinite(u) && Number.isFinite(e)) {
          validCount++;
          if (Math.abs(u - e) > Math.max(tolerance, Math.abs(e) * 1e-3)) return false;
        }
      }
      return validCount >= 3;
    }
    if (expectedNumeric !== undefined) {
      const val = safeEvalNumber((s) => userCompiled.evaluate(s), 0);
      return Number.isFinite(val) && Math.abs(val - expectedNumeric) <= tolerance;
    }
    return false;
  } catch {
    return false;
  }
}

export function formatMathVal(val: number | 'inf' | '-inf' | 'dne', digits = 4): string {
  if (val === 'inf') return '+∞';
  if (val === '-inf') return '−∞';
  if (val === 'dne') return 'Tidak ada';
  if (!Number.isFinite(val)) return 'Tak terdefinisi';
  if (Math.abs(val) < 1e-9) return '0';
  return Number(val.toFixed(digits)).toString();
}
