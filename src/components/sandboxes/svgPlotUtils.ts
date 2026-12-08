export interface PlotBounds {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  width: number;
  height: number;
  pad?: number;
}

export function createMapper(bounds: PlotBounds) {
  const pad = bounds.pad ?? 36;
  const plotW = bounds.width - pad * 2;
  const plotH = bounds.height - pad * 2;

  const toSvgX = (x: number) =>
    pad + ((x - bounds.xMin) / (bounds.xMax - bounds.xMin)) * plotW;

  const toSvgY = (y: number) =>
    bounds.height - pad - ((y - bounds.yMin) / (bounds.yMax - bounds.yMin)) * plotH;

  return { toSvgX, toSvgY, pad, plotW, plotH };
}

/**
 * Samples a real function into discontinuous SVG path segments, automatically
 * breaking across NaN, Infinity, large vertical jumps (asymptotes/jumps), or explicit breaks.
 */
export function buildFunctionPaths(
  fn: (x: number) => number,
  bounds: PlotBounds,
  samples = 360,
  breakXs: number[] = []
): string[] {
  const { toSvgX, toSvgY } = createMapper(bounds);
  const paths: string[] = [];
  let current: string[] = [];
  const ySpan = bounds.yMax - bounds.yMin;
  const yLo = bounds.yMin - ySpan * 0.35;
  const yHi = bounds.yMax + ySpan * 0.35;
  const step = (bounds.xMax - bounds.xMin) / samples;

  let prevY: number | null = null;
  let prevX: number | null = null;

  for (let i = 0; i <= samples; i++) {
    const x = bounds.xMin + i * step;
    const crossedBreak =
      prevX !== null && breakXs.some((bx) => (prevX! < bx && x >= bx) || Math.abs(x - bx) < step * 0.35);

    if (crossedBreak) {
      if (current.length > 1) paths.push(current.join(' '));
      current = [];
      prevY = null;
    }

    const y = fn(x);
    const valid = Number.isFinite(y) && y >= yLo && y <= yHi;

    if (!valid) {
      if (current.length > 1) paths.push(current.join(' '));
      current = [];
      prevY = null;
      prevX = x;
      continue;
    }

    if (prevY !== null && Math.abs(y - prevY) > ySpan * 0.65) {
      if (current.length > 1) paths.push(current.join(' '));
      current = [];
    }

    const sx = toSvgX(x);
    const sy = toSvgY(y);
    current.push(`${current.length === 0 ? 'M' : 'L'} ${sx.toFixed(2)} ${sy.toFixed(2)}`);
    prevY = y;
    prevX = x;
  }

  if (current.length > 1) paths.push(current.join(' '));
  return paths;
}

export function getNiceTicks(min: number, max: number, targetCount = 6): number[] {
  const span = max - min;
  if (span <= 0) return [];
  const rawStep = span / targetCount;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  let niceStep = mag;
  if (norm > 5) niceStep = 10 * mag;
  else if (norm > 2) niceStep = 5 * mag;
  else if (norm > 1) niceStep = 2 * mag;

  const start = Math.ceil(min / niceStep) * niceStep;
  const ticks: number[] = [];
  for (let v = start; v <= max + niceStep * 0.001; v += niceStep) {
    const rounded = Math.abs(v) < 1e-9 ? 0 : Number(v.toFixed(4));
    ticks.push(rounded);
  }
  return ticks;
}

export function formatNum(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return 'Undefined';
  if (Math.abs(n) < 1e-9) return '0';
  return Number(n.toFixed(digits)).toString();
}
