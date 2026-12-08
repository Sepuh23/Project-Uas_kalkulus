import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Grid3X3,
  Keyboard,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { GraphPresetSpec } from '../../types/curriculum';
import {
  analyzeLimit,
  compileMathExpression,
  computeIntegralValue,
  computeNewtonSteps,
  detectChapter3Features,
  formatMathVal,
  IntegralMethod,
} from '../../lib/mathEngine';
import { getNiceTicks } from '../sandboxes/svgPlotUtils';
import { MathFormula } from '../MathFormula';

interface DesmosGrapherProps {
  activePreset: GraphPresetSpec;
  presetVersion: number;
  defaultChapterTool: 1 | 2 | 3 | 4;
  autoPlaySignal?: number;
  onExprChange?: (expr: string) => void;
  onToolChange?: (tool: 1 | 2 | 3 | 4) => void;
}

const QUICK_FORMULAS: Array<{ label: string; expr: string }> = [
  { label: 'x^2', expr: 'x^2' },
  { label: 'sin(x)', expr: 'sin(x)' },
  { label: 'cos(x)', expr: 'cos(x)' },
  { label: 'exp(-x)', expr: 'exp(-x)' },
  { label: 'sqrt(x)', expr: 'sqrt(x)' },
  { label: '1/x', expr: '1/x' },
  { label: 'sin(x)/x', expr: 'sin(x)/x' },
  { label: '(x^2-4)/(x-2)', expr: '(x^2 - 4)/(x - 2)' },
  { label: 'x^3 - 3*x', expr: 'x^3 - 3*x' },
];

const QUICK_SYMBOLS: Array<{ label: string; insert: string; cursorBack?: number }> = [
  { label: '^', insert: '^' },
  { label: '√', insert: 'sqrt()', cursorBack: 1 },
  { label: 'π', insert: 'pi' },
  { label: 'sin', insert: 'sin()', cursorBack: 1 },
  { label: 'cos', insert: 'cos()', cursorBack: 1 },
  { label: 'tan', insert: 'tan()', cursorBack: 1 },
  { label: 'ln', insert: 'ln()', cursorBack: 1 },
  { label: 'abs', insert: 'abs()', cursorBack: 1 },
  { label: '∞', insert: '∞' },
];

type SpeedOption = 0.5 | 1 | 2;
type DragTarget = 'none' | 'pan' | 'c' | 'x0' | 'q' | 'roller' | 'a' | 'b';

const PAD = 38;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * clamped);
  const g = Math.round(ag + (bg - ag) * clamped);
  const bl = Math.round(ab + (bb - ab) * clamped);
  return `rgb(${r}, ${g}, ${bl})`;
}

export const DesmosGrapher: React.FC<DesmosGrapherProps> = ({
  activePreset,
  presetVersion,
  defaultChapterTool,
  autoPlaySignal = 0,
  onExprChange,
  onToolChange,
}) => {
  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const [expr, setExpr] = useState(activePreset.expr);
  const [toolChapter, setToolChapter] = useState<1 | 2 | 3 | 4>(
    activePreset.chapterTool ?? defaultChapterTool
  );
  const [xDomain, setXDomain] = useState<[number, number]>(
    activePreset.xDomain ?? [-6, 6]
  );
  const [yDomain, setYDomain] = useState<[number, number]>(
    activePreset.yDomain ?? [-5, 5]
  );
  const [showGrid, setShowGrid] = useState(true);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Playback state: starts alive on load unless reduced-motion is preferred
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  const [speed, setSpeed] = useState<SpeedOption>(1);

  // Smooth curve draw-in reveal (0 -> 1) + ambient pulse clock
  const [revealProgress, setRevealProgress] = useState(prefersReducedMotion ? 1 : 0);
  const [pulsePhase, setPulsePhase] = useState(0);

  // Theme watcher for crisp canvas repaint on Light / Deep Obsidian switch
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false
  );

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setIsDark(root.classList.contains('dark'));
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);

  // Responsive HiDPI canvas size
  const canvasBoxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 720, height: 460 });

  useEffect(() => {
    const el = canvasBoxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 120 && rect.height > 120) {
        setCanvasSize({
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Bab 1: Limit state
  const [limitC, setLimitC] = useState(activePreset.c ?? 2);
  const [limitDelta, setLimitDelta] = useState(activePreset.delta ?? 1.25);
  const [showEpsilonDelta, setShowEpsilonDelta] = useState(false);

  // Bab 2: Derivative state
  const [x0, setX0] = useState(activePreset.x0 ?? 1);
  const [secantH, setSecantH] = useState(1.8);
  const [showDerivativeCurve, setShowDerivativeCurve] = useState(false);

  // Bab 3: Gradient surfer + Newton's Method
  const [ch3Mode, setCh3Mode] = useState<'roller' | 'newton'>(
    activePreset.newtonMode ? 'newton' : 'roller'
  );
  const [rollerX, setRollerX] = useState(-2.0);
  const [newtonX0, setNewtonX0] = useState(activePreset.newtonX0 ?? 2.2);
  const [newtonProgress, setNewtonProgress] = useState(0.2);

  // Bab 4: Riemann rectangles n: 1 -> 100
  const [boundA, setBoundA] = useState(activePreset.a ?? 0);
  const [boundB, setBoundB] = useState(activePreset.b ?? 2);
  const [subN, setSubN] = useState(activePreset.n ?? 6);
  const [integralMethod, setIntegralMethod] = useState<IntegralMethod>('midpoint');

  // Kinetic trail history for Chapter 3 surfer
  const rollerTrailRef = useRef<Array<{ x: number; y: number; slope: number }>>([]);

  // Pointer interaction state
  const inputRef = useRef<HTMLInputElement | null>(null);
  const keypadRef = useRef<HTMLDivElement | null>(null);
  const [dragTarget, setDragTarget] = useState<DragTarget>('none');
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    xDomain: [number, number];
    yDomain: [number, number];
  } | null>(null);
  const [hoverCoord, setHoverCoord] = useState<{
    x: number;
    y: number;
    fy: number;
  } | null>(null);

  // Trigger smooth left-to-right curve draw-in animation whenever expr or chapter changes
  useEffect(() => {
    rollerTrailRef.current = [];
    if (prefersReducedMotion) {
      setRevealProgress(1);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const duration = 560;
    setRevealProgress(0);

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setRevealProgress(easeOutCubic(t));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [expr, toolChapter, presetVersion, prefersReducedMotion]);

  // Close keypad on outside click
  useEffect(() => {
    if (!keypadOpen) return;
    const onDown = (e: MouseEvent) => {
      if (keypadRef.current && !keypadRef.current.contains(e.target as Node)) {
        setKeypadOpen(false);
      }
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [keypadOpen]);

  // Sync preset whenever active lesson or step changes
  useEffect(() => {
    setExpr(activePreset.expr);
    const nextTool = activePreset.chapterTool ?? defaultChapterTool;
    setToolChapter(nextTool);
    const nextXDom = activePreset.xDomain ?? [-6, 6];
    const nextYDom = activePreset.yDomain ?? [-5, 5];
    setXDomain(nextXDom);
    setYDomain(nextYDom);
    if (activePreset.c !== undefined) setLimitC(activePreset.c);
    setLimitDelta(activePreset.delta ?? 1.35);
    setShowEpsilonDelta(
      Boolean(activePreset.label && /ε|epsilon|delta|δ/i.test(activePreset.label))
    );
    if (activePreset.x0 !== undefined) setX0(activePreset.x0);
    setSecantH(1.85);
    if (activePreset.a !== undefined) setBoundA(activePreset.a);
    if (activePreset.b !== undefined) setBoundB(activePreset.b);
    setSubN(activePreset.n ?? 4);
    subNFloatRef.current = activePreset.n ?? 4;
    setCh3Mode(activePreset.newtonMode ? 'newton' : 'roller');
    if (activePreset.newtonX0 !== undefined) setNewtonX0(activePreset.newtonX0);
    setRollerX(nextXDom[0] + (nextXDom[1] - nextXDom[0]) * 0.18);
    setNewtonProgress(0.15);
    rollerTrailRef.current = [];
    setIsPlaying(!prefersReducedMotion);
    setDetailsOpen(false);
  }, [activePreset, presetVersion, defaultChapterTool, prefersReducedMotion]);

  // Auto-start smooth animation when triggered by clicking an interactive worked example step
  useEffect(() => {
    if (autoPlaySignal > 0) {
      if (toolChapter === 1) setLimitDelta(1.45);
      if (toolChapter === 2) setSecantH(2.0);
      if (toolChapter === 3) {
        rollerTrailRef.current = [];
        if (ch3Mode === 'newton') setNewtonProgress(0.05);
        else setRollerX(xDomain[0] + (xDomain[1] - xDomain[0]) * 0.15);
      }
      if (toolChapter === 4) {
        setSubN(2);
        subNFloatRef.current = 2;
      }
      setIsPlaying(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlaySignal]);

  useEffect(() => {
    onExprChange?.(expr);
  }, [expr, onExprChange]);

  useEffect(() => {
    onToolChange?.(toolChapter);
  }, [toolChapter, onToolChange]);

  const compiled = useMemo(() => compileMathExpression(expr), [expr]);

  // Derived mathematical quantities
  const limitData = useMemo(() => {
    if (compiled.error || toolChapter !== 1) return null;
    return analyzeLimit(compiled, limitC, limitDelta);
  }, [compiled, toolChapter, limitC, limitDelta]);

  const derivData = useMemo(() => {
    if (compiled.error || toolChapter !== 2) return null;
    const y0 = compiled.evalF(x0);
    const slope = compiled.evalDf(x0);
    const qX = x0 + secantH;
    const qY = compiled.evalF(qX);
    const secantSlope =
      Math.abs(secantH) > 1e-6 && Number.isFinite(y0) && Number.isFinite(qY)
        ? (qY - y0) / secantH
        : slope;
    return { y0, slope, qX, qY, secantSlope };
  }, [compiled, toolChapter, x0, secantH]);

  const ch3Features = useMemo(() => {
    if (compiled.error || toolChapter !== 3) return [];
    return detectChapter3Features(compiled, xDomain[0], xDomain[1]);
  }, [compiled, toolChapter, xDomain]);

  const newtonSteps = useMemo(() => {
    if (compiled.error || toolChapter !== 3 || ch3Mode !== 'newton') return [];
    return computeNewtonSteps(compiled, newtonX0, 5);
  }, [compiled, toolChapter, ch3Mode, newtonX0]);

  const rollerData = useMemo(() => {
    if (compiled.error || toolChapter !== 3) return null;
    const y = compiled.evalF(rollerX);
    const slope = compiled.evalDf(rollerX);
    return { x: rollerX, y, slope };
  }, [compiled, toolChapter, rollerX]);

  const integralData = useMemo(() => {
    if (compiled.error || toolChapter !== 4) return null;
    const exact = computeIntegralValue(compiled.evalF, boundA, boundB, subN, 'exact');
    const approx = computeIntegralValue(
      compiled.evalF,
      boundA,
      boundB,
      subN,
      integralMethod
    );
    const absErr = Math.abs(exact - approx);
    const relErrPct =
      Math.abs(exact) > 1e-6 ? Math.min(999, (absErr / Math.abs(exact)) * 100) : 0;
    const accuracyPct = Math.max(0, Math.min(100, 100 - relErrPct));
    return { exact, approx, absErr, relErrPct, accuracyPct };
  }, [compiled, toolChapter, boundA, boundB, subN, integralMethod]);

  // Plain-Indonesian 1-line visual caption
  const visualSummary = useMemo(() => {
    if (compiled.error) return 'Periksa format rumus f(x) di atas untuk melihat grafik.';

    if (toolChapter === 1 && limitData) {
      if (typeof limitData.twoSided === 'number') {
        return `Titik biru (kiri) dan merah (kanan) meluncur mendekati x = ${limitC} dan bertemu di tinggi y = ${formatMathVal(
          limitData.twoSided,
          2
        )}${limitData.hasRemovableHole ? ' (lingkaran berlubang: tidak terdefinisi tepat di c)' : ''}.`;
      }
      if (limitData.hasJump) {
        return `Dari kiri y menuju ${formatMathVal(
          limitData.leftLimit,
          2
        )}, sedangkan dari kanan menuju ${formatMathVal(
          limitData.rightLimit,
          2
        )} — karena terpisah, limit di x = ${limitC} tidak ada.`;
      }
      if (limitData.twoSided === 'inf' || limitData.twoSided === '-inf') {
        return `Di dekat x = ${limitC}, kurva melonjak tak terbatas menuju ${formatMathVal(
          limitData.twoSided
        )}.`;
      }
      return `Amati titik biru (kiri) dan merah (kanan) saat meluncur mendekati x = ${limitC}.`;
    }

    if (toolChapter === 2 && derivData) {
      if (!Number.isFinite(derivData.slope)) {
        return `Di x₀ = ${x0.toFixed(2)}, kurva tidak memiliki garis singgung terdefinisi.`;
      }
      const trend =
        Math.abs(derivData.slope) < 0.08
          ? 'mendatar'
          : derivData.slope > 0
          ? 'sedang naik'
          : 'sedang turun';
      if (Math.abs(secantH) < 0.06) {
        return `Garis sekan terkunci menjadi garis singgung di P(${x0.toFixed(
          2
        )}) dengan kemiringan ${formatMathVal(derivData.slope, 2)} (kurva ${trend}).`;
      }
      return `Saat jarak h menyusut menuju 0, segitiga Δy/Δx mengecil dan garis kuning berubah menjadi garis singgung hijau di P.`;
    }

    if (toolChapter === 3) {
      if (ch3Mode === 'newton' && newtonSteps.length > 0) {
        const idx = Math.min(Math.ceil(newtonProgress), newtonSteps.length - 1);
        const cur = newtonSteps[idx];
        return `Iterasi ke-${cur.n}: garis singgung menembak sumbu-x di x${cur.n} = ${cur.x.toFixed(
          4
        )}, makin dekat ke akar f(x) = 0.`;
      }
      if (rollerData && Number.isFinite(rollerData.slope)) {
        const stateText =
          Math.abs(rollerData.slope) <= 0.14
            ? 'datar di puncak/lembah (f′ ≈ 0)'
            : rollerData.slope > 0
            ? 'sedang naik (jejak hijau, f′ > 0)'
            : 'sedang turun (jejak merah, f′ < 0)';
        return `Di x = ${rollerData.x.toFixed(2)}, partikel menunjukkan kurva ${stateText}.`;
      }
    }

    if (toolChapter === 4 && integralData) {
      const a = Math.min(boundA, boundB);
      const b = Math.max(boundA, boundB);
      if (integralMethod === 'exact') {
        return `Area hijau menunjukkan luas eksak di bawah kurva dari x = ${a} hingga x = ${b}.`;
      }
      return `${subN} balok Riemann menaksir luas dari x = ${a} ke ${b} dengan akurasi ${integralData.accuracyPct.toFixed(
        1
      )}%.`;
    }

    return 'Seret titik pada grafik atau tekan Putar untuk melihat animasi.';
  }, [
    compiled.error,
    toolChapter,
    limitData,
    limitC,
    derivData,
    x0,
    secantH,
    ch3Mode,
    newtonSteps,
    newtonProgress,
    rollerData,
    integralData,
    boundA,
    boundB,
    subN,
    integralMethod,
  ]);

  // Real 60fps requestAnimationFrame Physics & Calculus Loop
  const animClockRef = useRef(0);
  const subNFloatRef = useRef(subN);
  const rollerDirRef = useRef(1);
  const pauseHoldRef = useRef(0);

  useEffect(() => {
    subNFloatRef.current = subN;
  }, [subN]);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      animClockRef.current += dt;
      setPulsePhase(animClockRef.current);

      const s = speed;
      if (toolChapter === 1) {
        // Smooth glide in -> hold briefly at convergence ripple -> smoothly restart
        if (pauseHoldRef.current > 0) {
          pauseHoldRef.current = Math.max(0, pauseHoldRef.current - dt);
          if (pauseHoldRef.current === 0) {
            setLimitDelta(1.55);
          }
        } else {
          setLimitDelta((prev) => {
            if (prev <= 0.03) {
              pauseHoldRef.current = 1.1;
              return 0.025;
            }
            const next = prev * Math.exp(-0.95 * dt * s);
            return Math.max(0.025, Number(next.toFixed(4)));
          });
        }
      } else if (toolChapter === 2) {
        // Smooth secant h -> 0 -> hold at tangent lock-in flash -> loop gently
        if (pauseHoldRef.current > 0) {
          pauseHoldRef.current = Math.max(0, pauseHoldRef.current - dt);
          if (pauseHoldRef.current === 0) {
            setSecantH(1.9);
          }
        } else {
          setSecantH((prev) => {
            if (Math.abs(prev) <= 0.01) {
              pauseHoldRef.current = 1.4;
              return 0.004;
            }
            const next = prev * Math.exp(-1.15 * dt * s);
            return Math.abs(next) < 0.01 ? 0.004 : Number(next.toFixed(4));
          });
        }
      } else if (toolChapter === 3) {
        if (ch3Mode === 'roller') {
          const minX = xDomain[0] + (xDomain[1] - xDomain[0]) * 0.1;
          const maxX = xDomain[1] - (xDomain[1] - xDomain[0]) * 0.1;
          const span = maxX - minX;
          setRollerX((prev) => {
            let next = prev + rollerDirRef.current * dt * span * 0.17 * s;
            if (next >= maxX) {
              next = maxX;
              rollerDirRef.current = -1;
            } else if (next <= minX) {
              next = minX;
              rollerDirRef.current = 1;
            }
            const rounded = Number(next.toFixed(4));
            if (!compiled.error) {
              const ry = compiled.evalF(rounded);
              const rsl = compiled.evalDf(rounded);
              if (Number.isFinite(ry) && Number.isFinite(rsl)) {
                const trail = rollerTrailRef.current;
                trail.push({ x: rounded, y: ry, slope: rsl });
                if (trail.length > 42) trail.shift();
              }
            }
            return rounded;
          });
        } else {
          const maxSteps = Math.max(1, newtonSteps.length - 1);
          if (pauseHoldRef.current > 0) {
            pauseHoldRef.current = Math.max(0, pauseHoldRef.current - dt);
            if (pauseHoldRef.current === 0) setNewtonProgress(0.05);
          } else {
            setNewtonProgress((prev) => {
              const next = prev + dt * 0.85 * s;
              if (next >= maxSteps) {
                pauseHoldRef.current = 1.4;
                return maxSteps;
              }
              return next;
            });
          }
        }
      } else if (toolChapter === 4) {
        const cur = subNFloatRef.current;
        if (pauseHoldRef.current > 0) {
          pauseHoldRef.current = Math.max(0, pauseHoldRef.current - dt);
          if (pauseHoldRef.current === 0) {
            subNFloatRef.current = 2;
            setSubN(2);
          }
        } else if (cur >= 80) {
          pauseHoldRef.current = 1.4;
        } else {
          const nextFloat = Math.min(80, cur + dt * (2.6 + cur * 0.48) * s);
          subNFloatRef.current = nextFloat;
          const rounded = Math.max(1, Math.min(100, Math.round(nextFloat)));
          setSubN(rounded);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed, toolChapter, ch3Mode, xDomain, newtonSteps.length, compiled]);

  // Coordinate mapping helpers
  const mapCoords = useCallback(
    (w: number, h: number) => {
      const plotW = Math.max(10, w - PAD * 2);
      const plotH = Math.max(10, h - PAD * 2);
      const xSpan = xDomain[1] - xDomain[0];
      const ySpan = yDomain[1] - yDomain[0];
      return {
        plotW,
        plotH,
        toPxX: (x: number) => PAD + ((x - xDomain[0]) / xSpan) * plotW,
        toPxY: (y: number) => h - PAD - ((y - yDomain[0]) / ySpan) * plotH,
        toMathX: (px: number) => xDomain[0] + ((px - PAD) / plotW) * xSpan,
        toMathY: (py: number) => yDomain[0] + ((h - PAD - py) / plotH) * ySpan,
      };
    },
    [xDomain, yDomain]
  );

  // Expressive, 3Blue1Brown-Inspired 60fps HTML5 Canvas Render Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = canvasSize.width;
    const H = canvasSize.height;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Rich, crisp architectural palette
    const bg = isDark ? '#0B0D12' : '#FAFAF9';
    const gridColor = isDark ? '#181E2B' : '#ECECE8';
    const axisColor = isDark ? '#475569' : '#94A3B8';
    const tickText = isDark ? '#94A3B8' : '#64748B';
    const labelBg = isDark ? 'rgba(17, 21, 30, 0.94)' : 'rgba(255, 255, 255, 0.96)';
    const labelBorder = isDark ? '#273142' : '#E2E8F0';
    const coral = isDark ? '#F4715E' : '#E05A47';
    const cyan = isDark ? '#22D3EE' : '#0284C7';
    const emerald = isDark ? '#34D399' : '#059669';
    const amber = isDark ? '#FBBF24' : '#D97706';

    // Subtle radial spotlight backdrop for studio depth
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const spotGrad = ctx.createRadialGradient(
      W * 0.5,
      H * 0.48,
      20,
      W * 0.5,
      H * 0.48,
      Math.max(W, H) * 0.65
    );
    if (isDark) {
      spotGrad.addColorStop(0, 'rgba(30, 41, 59, 0.24)');
      spotGrad.addColorStop(1, 'rgba(11, 13, 18, 0)');
    } else {
      spotGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      spotGrad.addColorStop(1, 'rgba(244, 244, 240, 0.25)');
    }
    ctx.fillStyle = spotGrad;
    ctx.fillRect(0, 0, W, H);

    const { plotW, plotH, toPxX, toPxY } = mapCoords(W, H);
    const xTicks = getNiceTicks(xDomain[0], xDomain[1], 7);
    const yTicks = getNiceTicks(yDomain[0], yDomain[1], 5);

    // 1. Clean Gridlines
    if (showGrid) {
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const x of xTicks) {
        const px = Math.round(toPxX(x)) + 0.5;
        ctx.moveTo(px, PAD);
        ctx.lineTo(px, H - PAD);
      }
      for (const y of yTicks) {
        const py = Math.round(toPxY(y)) + 0.5;
        ctx.moveTo(PAD, py);
        ctx.lineTo(W - PAD, py);
      }
      ctx.stroke();
    }

    // 2. Coordinate Axes + x/y labels
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    const hasZeroY = yDomain[0] <= 0 && yDomain[1] >= 0;
    const hasZeroX = xDomain[0] <= 0 && xDomain[1] >= 0;
    if (hasZeroY) {
      const py0 = Math.round(toPxY(0)) + 0.5;
      ctx.moveTo(PAD, py0);
      ctx.lineTo(W - PAD, py0);
    }
    if (hasZeroX) {
      const px0 = Math.round(toPxX(0)) + 0.5;
      ctx.moveTo(px0, PAD);
      ctx.lineTo(px0, H - PAD);
    }
    ctx.stroke();

    ctx.fillStyle = tickText;
    ctx.font = '600 11px "Inter", sans-serif';
    if (hasZeroY) {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('x', W - PAD + 8, toPxY(0));
    }
    if (hasZeroX) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('y', toPxX(0), PAD - 8);
    }

    // 3. Tick Labels
    ctx.fillStyle = tickText;
    ctx.font = '10.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const x of xTicks) {
      ctx.fillText(String(x), toPxX(x), H - PAD + 8);
    }
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const y of yTicks) {
      ctx.fillText(String(y), PAD - 8, toPxY(y));
    }

    // Helper: crisp floating label tag on canvas
    const drawTag = (
      text: string,
      px: number,
      py: number,
      accentColor: string,
      align: 'center' | 'left' | 'right' = 'center'
    ) => {
      ctx.save();
      ctx.font = '600 11px "Inter", sans-serif';
      const tw = ctx.measureText(text).width;
      const padX = 7;
      const boxW = tw + padX * 2;
      const boxH = 21;

      let bx =
        align === 'left' ? px : align === 'right' ? px - boxW : px - boxW / 2;
      let by = py - boxH / 2;

      bx = Math.max(PAD + 6, Math.min(W - PAD - boxW - 6, bx));
      by = Math.max(PAD + 6, Math.min(H - PAD - boxH - 6, by));

      ctx.shadowColor = isDark ? 'rgba(0,0,0,0.4)' : 'rgba(15,23,42,0.08)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = labelBg;
      ctx.strokeStyle = labelBorder;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 6);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.stroke();

      ctx.fillStyle = accentColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, bx + boxW / 2, by + boxH / 2 + 0.5);
      ctx.restore();
    };

    // Helper: animated expanding ripple ring
    const drawRipple = (
      px: number,
      py: number,
      color: string,
      phase: number,
      maxRadius = 24
    ) => {
      const p = ((phase % 1) + 1) % 1;
      const r = 6 + p * maxRadius;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = (1 - p) * 0.58;
      ctx.lineWidth = 2 * (1 - p * 0.4);
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    // Helper: luminous point marker
    const drawDot = (
      px: number,
      py: number,
      radius: number,
      color: string,
      hollow = false,
      glow = true
    ) => {
      ctx.save();
      if (glow) {
        ctx.shadowColor = color;
        ctx.shadowBlur = isDark ? 14 : 8;
      }
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      if (hollow) {
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = color;
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = bg;
        ctx.stroke();
      }
      ctx.restore();
    };

    // Clip to plotting frame
    ctx.save();
    ctx.beginPath();
    ctx.rect(PAD, PAD, plotW, plotH);
    ctx.clip();

    // Helper: draw continuous curve with optional subtle under-curve wash & draw-in sweep
    const drawCurve = (
      fn: (x: number) => number,
      strokeStyle: string,
      lineWidth: number,
      options?: {
        dashed?: number[];
        maxX?: number;
        breakX?: number;
        areaWash?: boolean;
        glow?: boolean;
      }
    ): { lastPx: number; lastPy: number } | null => {
      const dashed = options?.dashed ?? [];
      const maxX = options?.maxX;
      const breakX = options?.breakX;
      const samples = Math.max(380, Math.round(plotW * 0.9));
      const ySpan = yDomain[1] - yDomain[0];
      const yLo = yDomain[0] - ySpan * 0.45;
      const yHi = yDomain[1] + ySpan * 0.45;
      const xEnd = maxX !== undefined ? Math.min(xDomain[1], maxX) : xDomain[1];
      const step = (xEnd - xDomain[0]) / samples;
      if (step <= 0) return null;

      // Collect continuous segments so we can softly shade under-curve ribbon cleanly
      const segments: Array<Array<{ px: number; py: number }>> = [];
      let currentSeg: Array<{ px: number; py: number }> = [];
      let prevY = NaN;
      let prevX = NaN;
      let lastPt: { lastPx: number; lastPy: number } | null = null;

      for (let i = 0; i <= samples; i++) {
        const x = xDomain[0] + i * step;
        const crossedBreak =
          breakX !== undefined &&
          Number.isFinite(prevX) &&
          ((prevX < breakX && x >= breakX) || Math.abs(x - breakX) < step * 0.4);

        if (crossedBreak && currentSeg.length > 0) {
          segments.push(currentSeg);
          currentSeg = [];
          prevY = NaN;
        }

        const y = fn(x);
        const valid = Number.isFinite(y) && y >= yLo && y <= yHi;
        if (!valid) {
          if (currentSeg.length > 0) {
            segments.push(currentSeg);
            currentSeg = [];
          }
          prevY = NaN;
          prevX = x;
          continue;
        }

        if (currentSeg.length > 0 && Number.isFinite(prevY) && Math.abs(y - prevY) > ySpan * 0.65) {
          segments.push(currentSeg);
          currentSeg = [];
        }

        const px = toPxX(x);
        const py = toPxY(y);
        currentSeg.push({ px, py });
        lastPt = { lastPx: px, lastPy: py };
        prevY = y;
        prevX = x;
      }
      if (currentSeg.length > 0) segments.push(currentSeg);

      // Optional subtle vertical area wash under the curve for depth (skipped in Chapter 4 so Riemann bars shine)
      if (options?.areaWash && hasZeroY) {
        const py0 = toPxY(0);
        const washGrad = ctx.createLinearGradient(0, PAD, 0, H - PAD);
        if (isDark) {
          washGrad.addColorStop(0, 'rgba(244, 113, 94, 0.12)');
          washGrad.addColorStop(0.5, 'rgba(244, 113, 94, 0.03)');
          washGrad.addColorStop(1, 'rgba(244, 113, 94, 0.08)');
        } else {
          washGrad.addColorStop(0, 'rgba(224, 90, 71, 0.09)');
          washGrad.addColorStop(0.5, 'rgba(224, 90, 71, 0.02)');
          washGrad.addColorStop(1, 'rgba(224, 90, 71, 0.06)');
        }
        ctx.save();
        ctx.fillStyle = washGrad;
        for (const seg of segments) {
          if (seg.length < 2) continue;
          ctx.beginPath();
          ctx.moveTo(seg[0].px, py0);
          for (const pt of seg) ctx.lineTo(pt.px, pt.py);
          ctx.lineTo(seg[seg.length - 1].px, py0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Main crisp curve stroke
      ctx.save();
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash(dashed);
      if (options?.glow) {
        ctx.shadowColor = isDark
          ? 'rgba(244, 113, 94, 0.45)'
          : 'rgba(224, 90, 71, 0.22)';
        ctx.shadowBlur = isDark ? 12 : 6;
      }
      ctx.beginPath();
      for (const seg of segments) {
        if (seg.length < 2) continue;
        ctx.moveTo(seg[0].px, seg[0].py);
        for (let j = 1; j < seg.length; j++) {
          ctx.lineTo(seg[j].px, seg[j].py);
        }
      }
      ctx.stroke();
      ctx.restore();

      return lastPt;
    };

    // Helper: draw glowing comet motion trail along f(x) between two x values
    const drawCurveTrail = (
      fn: (x: number) => number,
      fromX: number,
      toX: number,
      color: string
    ) => {
      const steps = 18;
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps;
        const t1 = (i + 1) / steps;
        const xa = fromX + (toX - fromX) * t0;
        const xb = fromX + (toX - fromX) * t1;
        const ya = fn(xa);
        const yb = fn(xb);
        if (!Number.isFinite(ya) || !Number.isFinite(yb)) continue;
        if (Math.abs(yb - ya) > (yDomain[1] - yDomain[0]) * 0.5) continue;
        ctx.strokeStyle = color;
        ctx.globalAlpha = t1 * 0.62;
        ctx.lineWidth = 2.2 + t1 * 4.5;
        ctx.beginPath();
        ctx.moveTo(toPxX(xa), toPxY(ya));
        ctx.lineTo(toPxX(xb), toPxY(yb));
        ctx.stroke();
      }
      ctx.restore();
    };

    if (!compiled.error) {
      const sweepMaxX =
        revealProgress < 0.999
          ? xDomain[0] + (xDomain[1] - xDomain[0]) * revealProgress
          : undefined;

      // === BAB 1 OPTIONAL BACKGROUND: ε-δ Tolerance Band ===
      if (toolChapter === 1 && limitData && showEpsilonDelta) {
        const cPxL = toPxX(limitC - limitDelta);
        const cPxR = toPxX(limitC + limitDelta);

        ctx.fillStyle = isDark
          ? 'rgba(244, 113, 94, 0.09)'
          : 'rgba(224, 90, 71, 0.07)';
        ctx.fillRect(cPxL, PAD, cPxR - cPxL, plotH);

        if (typeof limitData.twoSided === 'number') {
          const L = limitData.twoSided;
          const yLeft = compiled.evalF(limitC - limitDelta);
          const yRight = compiled.evalF(limitC + limitDelta);
          const eps = Math.max(
            0.08,
            Math.max(
              Number.isFinite(yLeft) ? Math.abs(yLeft - L) : 0,
              Number.isFinite(yRight) ? Math.abs(yRight - L) : 0
            ) * 1.15
          );
          const pyTop = toPxY(L + eps);
          const pyBot = toPxY(L - eps);

          ctx.fillStyle = isDark
            ? 'rgba(34, 211, 238, 0.09)'
            : 'rgba(2, 132, 199, 0.07)';
          ctx.fillRect(PAD, pyTop, plotW, pyBot - pyTop);

          ctx.strokeStyle = emerald;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 3]);
          ctx.strokeRect(cPxL, pyTop, cPxR - cPxL, pyBot - pyTop);
          ctx.setLineDash([]);
        }
      }

      // === BAB 4 GRADIENT RIEMANN BARS / EXACT AREA ===
      if (toolChapter === 4) {
        const a = Math.min(boundA, boundB);
        const b = Math.max(boundA, boundB);
        if (Math.abs(b - a) > 1e-6) {
          const py0 = toPxY(0);

          const makeBarFill = (topY: number, botY: number, isPositive: boolean) => {
            const g = ctx.createLinearGradient(0, topY, 0, botY);
            if (isPositive) {
              g.addColorStop(
                0,
                isDark ? 'rgba(52, 211, 153, 0.42)' : 'rgba(5, 150, 105, 0.30)'
              );
              g.addColorStop(
                1,
                isDark ? 'rgba(52, 211, 153, 0.08)' : 'rgba(5, 150, 105, 0.06)'
              );
            } else {
              g.addColorStop(
                0,
                isDark ? 'rgba(34, 211, 238, 0.08)' : 'rgba(2, 132, 199, 0.06)'
              );
              g.addColorStop(
                1,
                isDark ? 'rgba(34, 211, 238, 0.42)' : 'rgba(2, 132, 199, 0.30)'
              );
            }
            return g;
          };

          if (integralMethod === 'exact') {
            const segs = 140;
            const h = (b - a) / segs;
            for (let i = 0; i < segs; i++) {
              const xL = a + i * h;
              const xR = a + (i + 1) * h;
              const yL = compiled.evalF(xL);
              const yR = compiled.evalF(xR);
              if (!Number.isFinite(yL) || !Number.isFinite(yR)) continue;
              const pyL = toPxY(yL);
              const pyR = toPxY(yR);
              const pos = yL + yR >= 0;
              ctx.fillStyle = makeBarFill(
                Math.min(py0, pyL, pyR),
                Math.max(py0, pyL, pyR),
                pos
              );
              ctx.beginPath();
              ctx.moveTo(toPxX(xL), py0);
              ctx.lineTo(toPxX(xL), pyL);
              ctx.lineTo(toPxX(xR), pyR);
              ctx.lineTo(toPxX(xR), py0);
              ctx.closePath();
              ctx.fill();
            }
          } else {
            const dx = (b - a) / subN;
            for (let i = 0; i < subN; i++) {
              const xL = a + i * dx;
              const xR = xL + dx;
              const pxL = toPxX(xL);
              const pxR = toPxX(xR);

              if (integralMethod === 'trapezoidal') {
                const yL = compiled.evalF(xL);
                const yR = compiled.evalF(xR);
                if (!Number.isFinite(yL) || !Number.isFinite(yR)) continue;
                const pyL = toPxY(yL);
                const pyR = toPxY(yR);
                const pos = yL + yR >= 0;
                ctx.fillStyle = makeBarFill(
                  Math.min(py0, pyL, pyR),
                  Math.max(py0, pyL, pyR),
                  pos
                );
                ctx.strokeStyle = pos ? emerald : cyan;
                ctx.lineWidth = subN > 45 ? 0.5 : 1.1;
                ctx.beginPath();
                ctx.moveTo(pxL, py0);
                ctx.lineTo(pxL, pyL);
                ctx.lineTo(pxR, pyR);
                ctx.lineTo(pxR, py0);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
              } else {
                const sampleX =
                  integralMethod === 'left'
                    ? xL
                    : integralMethod === 'right'
                    ? xR
                    : (xL + xR) / 2;
                const yVal = compiled.evalF(sampleX);
                if (!Number.isFinite(yVal)) continue;
                const pyVal = toPxY(yVal);
                const pos = yVal >= 0;
                const top = Math.min(py0, pyVal);
                const bot = Math.max(py0, pyVal);
                const rectW = Math.max(0.9, pxR - pxL);
                const rectH = bot - top;

                ctx.fillStyle = makeBarFill(top, bot, pos);
                ctx.fillRect(pxL, top, rectW, rectH);

                if (subN <= 65) {
                  ctx.strokeStyle = pos ? emerald : cyan;
                  ctx.globalAlpha = subN > 35 ? 0.45 : 0.72;
                  ctx.lineWidth = subN > 35 ? 0.6 : 1.05;
                  ctx.strokeRect(pxL, top, rectW, rectH);
                  ctx.globalAlpha = 1;
                }

                // Bright top/bottom cap line where bar meets the curve
                ctx.strokeStyle = pos ? emerald : cyan;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(pxL, pyVal);
                ctx.lineTo(pxR, pyVal);
                ctx.stroke();
              }
            }
          }

          // Clean draggable boundary markers with ripple & a/b tags
          const markers: Array<{ label: string; val: number }> = [
            { label: `a = ${boundA}`, val: boundA },
            { label: `b = ${boundB}`, val: boundB },
          ];
          for (const mk of markers) {
            const bpx = toPxX(mk.val);
            ctx.strokeStyle = emerald;
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(bpx, PAD);
            ctx.lineTo(bpx, H - PAD);
            ctx.stroke();
            ctx.setLineDash([]);
            drawDot(bpx, py0, 6.2, emerald);
            drawTag(mk.label, bpx, py0 + 22, emerald, 'center');
          }
        }
      }

      // === BAB 2 OPTIONAL DERIVATIVE CURVE f'(x) ===
      if (toolChapter === 2 && showDerivativeCurve) {
        drawCurve(compiled.evalDf, emerald, 1.8, {
          dashed: [6, 4],
          maxX: sweepMaxX,
        });
        const dfAtX0 = compiled.evalDf(x0);
        if (Number.isFinite(dfAtX0)) {
          drawDot(toPxX(x0), toPxY(dfAtX0), 4.8, emerald);
        }
      }

      // === MAIN FUNCTION CURVE f(x) WITH ANIMATED DRAW-IN SWEEP + SUBTLE AREA WASH ===
      const sparkPt = drawCurve(compiled.evalF, coral, 2.9, {
        maxX: sweepMaxX,
        breakX: toolChapter === 1 ? limitC : undefined,
        areaWash: toolChapter !== 4,
        glow: true,
      });

      // Glowing leading spark while curve is drawing in
      if (revealProgress < 0.995 && sparkPt) {
        drawDot(sparkPt.lastPx, sparkPt.lastPy, 5.5, coral, false, true);
      }

      // === BAB 1 FOREGROUND: Comet-Trail Converging Dots + Target Ripple ===
      if (toolChapter === 1 && limitData && revealProgress > 0.7) {
        const cPx = toPxX(limitC);
        const py0 = toPxY(0);
        const px0 = toPxX(0);

        // Subtle target vertical guide x = c
        ctx.strokeStyle = axisColor;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(cPx, PAD);
        ctx.lineTo(cPx, H - PAD);
        ctx.stroke();
        ctx.setLineDash([]);
        drawTag(`x = ${limitC}`, cPx, H - PAD - 20, tickText, 'center');

        // Left approaching comet dot (Blue/Cyan) with fading wake trail
        const lx = limitC - limitDelta;
        const ly = compiled.evalF(lx);
        if (Number.isFinite(ly)) {
          const lpx = toPxX(lx);
          const lpy = toPxY(ly);
          const trailSpan = Math.min(0.65, limitDelta * 0.7 + 0.14);
          drawCurveTrail(compiled.evalF, lx - trailSpan, lx, cyan);

          ctx.save();
          ctx.strokeStyle = cyan;
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = 1.3;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(lpx, py0);
          ctx.lineTo(lpx, lpy);
          if (hasZeroX) ctx.lineTo(px0, lpy);
          ctx.stroke();
          ctx.restore();

          drawDot(lpx, lpy, 6.4, cyan);
          if (limitDelta > 0.25) {
            drawTag('Kiri', lpx - 12, lpy - 18, cyan, 'right');
          }
        }

        // Right approaching comet dot (Coral) with fading wake trail
        const rx = limitC + limitDelta;
        const ry = compiled.evalF(rx);
        if (Number.isFinite(ry)) {
          const rpx = toPxX(rx);
          const rpy = toPxY(ry);
          const trailSpan = Math.min(0.65, limitDelta * 0.7 + 0.14);
          drawCurveTrail(compiled.evalF, rx + trailSpan, rx, coral);

          ctx.save();
          ctx.strokeStyle = coral;
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = 1.3;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(rpx, py0);
          ctx.lineTo(rpx, rpy);
          if (hasZeroX) ctx.lineTo(px0, rpy);
          ctx.stroke();
          ctx.restore();

          drawDot(rpx, rpy, 6.4, coral);
          if (limitDelta > 0.25) {
            drawTag('Kanan', rpx + 12, rpy - 18, coral, 'left');
          }
        }

        // Expanding emerald convergence ripple when dots close in on L
        if (typeof limitData.twoSided === 'number') {
          const lPy = toPxY(limitData.twoSided);
          if (limitDelta < 0.24) {
            drawRipple(cPx, lPy, emerald, pulsePhase * 1.15, 28);
            drawRipple(cPx, lPy, emerald, pulsePhase * 1.15 + 0.5, 28);
          }
          drawDot(cPx, lPy, 6.8, emerald, limitData.hasRemovableHole);
          drawTag(
            `Limit L = ${formatMathVal(limitData.twoSided, 2)}`,
            cPx + 14,
            lPy - 20,
            emerald,
            'left'
          );
        } else if (limitData.hasJump) {
          if (typeof limitData.leftLimit === 'number') {
            drawRipple(cPx, toPxY(limitData.leftLimit), cyan, pulsePhase * 0.9, 16);
            drawDot(cPx, toPxY(limitData.leftLimit), 5.8, cyan, true);
          }
          if (typeof limitData.rightLimit === 'number') {
            drawRipple(cPx, toPxY(limitData.rightLimit), coral, pulsePhase * 0.9 + 0.5, 16);
            drawDot(cPx, toPxY(limitData.rightLimit), 5.8, coral, true);
          }
        }
      }

      // === BAB 2 FOREGROUND: Morphing Secant -> Tangent + Shaded Slope Triangle + Lock-In Flash ===
      if (toolChapter === 2 && derivData && Number.isFinite(derivData.y0) && revealProgress > 0.7) {
        const pX = toPxX(x0);
        const pY = toPxY(derivData.y0);
        const nearLock = Math.abs(secantH) < 0.06;
        const morphT = Math.max(0, Math.min(1, 1 - Math.abs(secantH) / 1.8));
        const secantColor = lerpColor(
          isDark ? '#FBBF24' : '#D97706',
          isDark ? '#34D399' : '#059669',
          morphT * morphT
        );

        // True tangent line (emerald)
        if (Number.isFinite(derivData.slope)) {
          ctx.save();
          ctx.strokeStyle = emerald;
          ctx.lineWidth = nearLock ? 3 : 1.7;
          if (!nearLock) ctx.setLineDash([6, 4]);
          if (nearLock) {
            ctx.shadowColor = emerald;
            ctx.shadowBlur = isDark ? 16 : 9;
          }
          ctx.beginPath();
          ctx.moveTo(
            toPxX(xDomain[0]),
            toPxY(derivData.y0 + derivData.slope * (xDomain[0] - x0))
          );
          ctx.lineTo(
            toPxX(xDomain[1]),
            toPxY(derivData.y0 + derivData.slope * (xDomain[1] - x0))
          );
          ctx.stroke();
          ctx.restore();
        }

        // Secant line + translucent shaded rise/run triangle
        if (!nearLock && Number.isFinite(derivData.qY)) {
          const qPx = toPxX(derivData.qX);
          const qPy = toPxY(derivData.qY);

          // Soft shaded triangle fill so Δy/Δx ratio is immediately visual
          ctx.save();
          ctx.fillStyle = isDark
            ? 'rgba(251, 191, 36, 0.12)'
            : 'rgba(217, 119, 6, 0.10)';
          ctx.beginPath();
          ctx.moveTo(pX, pY);
          ctx.lineTo(qPx, pY);
          ctx.lineTo(qPx, qPy);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = secantColor;
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(pX, pY);
          ctx.lineTo(qPx, pY);
          ctx.lineTo(qPx, qPy);
          ctx.stroke();
          ctx.restore();

          if (Math.abs(qPx - pX) > 40) {
            ctx.save();
            ctx.font = '600 10.5px "JetBrains Mono", monospace';
            ctx.fillStyle = secantColor;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.fillText('Δx', (pX + qPx) / 2, pY + 5);
            ctx.restore();
          }
          if (Math.abs(qPy - pY) > 32) {
            ctx.save();
            ctx.font = '600 10.5px "JetBrains Mono", monospace';
            ctx.fillStyle = secantColor;
            ctx.textAlign = qPx >= pX ? 'left' : 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText('Δy', qPx + (qPx >= pX ? 6 : -6), (pY + qPy) / 2);
            ctx.restore();
          }

          // Morphing secant line
          ctx.save();
          ctx.strokeStyle = secantColor;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(
            toPxX(xDomain[0]),
            toPxY(derivData.y0 + derivData.secantSlope * (xDomain[0] - x0))
          );
          ctx.lineTo(
            toPxX(xDomain[1]),
            toPxY(derivData.y0 + derivData.secantSlope * (xDomain[1] - x0))
          );
          ctx.stroke();
          ctx.restore();

          drawDot(qPx, qPy, 6.2, secantColor);
          drawTag('Q (Sekan)', qPx, qPy - 19, secantColor, 'center');
        } else {
          // Crisp tangent lock-in ripple flash!
          drawRipple(pX, pY, emerald, pulsePhase * 1.2, 30);
          drawRipple(pX, pY, emerald, pulsePhase * 1.2 + 0.5, 30);
        }

        drawDot(pX, pY, 7.2, emerald);
        drawTag(
          nearLock
            ? `Singgung · m = ${formatMathVal(derivData.slope, 2)}`
            : 'P (Seret)',
          pX,
          pY - 23,
          emerald,
          'center'
        );
      }

      // === BAB 3 FOREGROUND: Kinetic Ribbon Surfer + Extrema Ripples / Animated Newton Laser ===
      if (toolChapter === 3 && revealProgress > 0.7) {
        const placedX: number[] = [];
        for (const feat of ch3Features) {
          const fx = toPxX(feat.x);
          const fy = toPxY(feat.y);
          const color =
            feat.kind === 'max'
              ? emerald
              : feat.kind === 'min'
              ? coral
              : amber;

          // Highlight ripple when surfer glides near a critical/inflection point
          if (
            ch3Mode === 'roller' &&
            rollerData &&
            Math.abs(rollerData.x - feat.x) < 0.45
          ) {
            drawRipple(fx, fy, color, pulsePhase * 1.4, 24);
          }

          drawDot(fx, fy, 5.2, color);

          const tooClose = placedX.some((px) => Math.abs(px - fx) < 64);
          if (!tooClose) {
            placedX.push(fx);
            const lbl =
              feat.kind === 'max'
                ? 'Maks'
                : feat.kind === 'min'
                ? 'Min'
                : 'Belok';
            drawTag(lbl, fx, feat.kind === 'min' ? fy + 20 : fy - 19, color, 'center');
          }
        }

        if (ch3Mode === 'roller' && rollerData && Number.isFinite(rollerData.y)) {
          // Fading color-coded kinetic ribbon trail along the curve
          const trail = rollerTrailRef.current;
          if (trail.length > 2) {
            ctx.save();
            ctx.lineCap = 'round';
            for (let i = 1; i < trail.length; i++) {
              const frac = i / trail.length;
              const prev = trail[i - 1];
              const cur = trail[i];
              if (Math.abs(cur.x - prev.x) > (xDomain[1] - xDomain[0]) * 0.15) continue;
              const segColor =
                Math.abs(cur.slope) <= 0.14
                  ? amber
                  : cur.slope > 0
                  ? emerald
                  : coral;
              ctx.strokeStyle = segColor;
              ctx.globalAlpha = frac * 0.72;
              ctx.lineWidth = 2.5 + frac * 4.5;
              ctx.beginPath();
              ctx.moveTo(toPxX(prev.x), toPxY(prev.y));
              ctx.lineTo(toPxX(cur.x), toPxY(cur.y));
              ctx.stroke();
            }
            ctx.restore();
          }

          const px = toPxX(rollerData.x);
          const py = toPxY(rollerData.y);
          const sl = rollerData.slope;
          const color =
            Math.abs(sl) <= 0.14 ? amber : sl > 0 ? emerald : coral;
          const dirLabel =
            Math.abs(sl) <= 0.14
              ? 'Datar (f′ ≈ 0)'
              : sl > 0
              ? 'Naik (f′ > 0)'
              : 'Turun (f′ < 0)';

          if (Number.isFinite(sl)) {
            const vx = toPxX(rollerData.x + 1) - px;
            const vy = toPxY(rollerData.y + sl) - py;
            const mag = Math.hypot(vx, vy) || 1;
            const ux = vx / mag;
            const uy = vy / mag;
            const tailX = px - ux * 28;
            const tailY = py - uy * 28;
            const tipX = px + ux * 50;
            const tipY = py + uy * 50;

            ctx.save();
            ctx.strokeStyle = color;
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = isDark ? 12 : 6;
            ctx.lineWidth = 2.8;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(tailX, tailY);
            ctx.lineTo(tipX, tipY);
            ctx.stroke();

            const headLen = 10;
            const ang = Math.atan2(tipY - tailY, tipX - tailX);
            ctx.beginPath();
            ctx.moveTo(tipX, tipY);
            ctx.lineTo(
              tipX - headLen * Math.cos(ang - 0.45),
              tipY - headLen * Math.sin(ang - 0.45)
            );
            ctx.lineTo(
              tipX - headLen * Math.cos(ang + 0.45),
              tipY - headLen * Math.sin(ang + 0.45)
            );
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          drawRipple(px, py, color, pulsePhase * 1.1, 18);
          drawDot(px, py, 7.2, color);
          drawTag(dirLabel, px, py - 25, color, 'center');
        }

        if (ch3Mode === 'newton' && newtonSteps.length > 0) {
          const py0 = toPxY(0);
          const completedSteps = Math.floor(newtonProgress);
          const frac = newtonProgress - completedSteps;

          for (let i = 0; i <= Math.min(completedSteps, newtonSteps.length - 1); i++) {
            const st = newtonSteps[i];
            const next = newtonSteps[i + 1];
            const sx = toPxX(st.x);
            const sy = toPxY(st.fx);

            // Animated vertical rise beam
            const riseT = i < completedSteps ? 1 : Math.min(1, frac * 2.2);
            const curRiseY = py0 + (sy - py0) * riseT;

            ctx.save();
            ctx.strokeStyle = cyan;
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(sx, py0);
            ctx.lineTo(sx, curRiseY);
            ctx.stroke();
            ctx.restore();

            if (riseT >= 0.95) {
              drawDot(sx, sy, 4.8, cyan);
            }

            // Animated diagonal tangent laser shooting to x-axis
            if (next && riseT >= 0.95) {
              const nx = toPxX(next.x);
              const shootT =
                i < completedSteps ? 1 : Math.max(0, Math.min(1, (frac - 0.45) / 0.55));
              const curEndX = sx + (nx - sx) * shootT;
              const curEndY = sy + (py0 - sy) * shootT;

              ctx.save();
              ctx.strokeStyle = amber;
              ctx.shadowColor = amber;
              ctx.shadowBlur = isDark ? 10 : 4;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(sx, sy);
              ctx.lineTo(curEndX, curEndY);
              ctx.stroke();
              ctx.restore();

              if (shootT >= 0.98) {
                const isLast = i + 1 === newtonSteps.length - 1;
                if (isLast) {
                  drawRipple(nx, py0, emerald, pulsePhase * 1.2, 24);
                }
                drawDot(nx, py0, isLast ? 6.8 : 4.8, isLast ? emerald : amber);
                if (i <= 2 || isLast) {
                  drawTag(
                    `x${next.n}`,
                    nx,
                    py0 + 21,
                    isLast ? emerald : amber,
                    'center'
                  );
                }
              }
            }
          }
          const x0Px = toPxX(newtonSteps[0].x);
          drawDot(x0Px, py0, 5.8, amber);
          drawTag('x₀', x0Px, py0 + 21, amber, 'center');
        }
      }

      // === SUBTLE HOVER CROSSHAIR ===
      if (hoverCoord && dragTarget === 'none') {
        const hx = toPxX(hoverCoord.x);
        ctx.save();
        ctx.strokeStyle = isDark
          ? 'rgba(148, 163, 184, 0.25)'
          : 'rgba(100, 116, 139, 0.25)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(hx, PAD);
        ctx.lineTo(hx, H - PAD);
        ctx.stroke();
        ctx.restore();

        if (Number.isFinite(hoverCoord.fy)) {
          drawDot(hx, toPxY(hoverCoord.fy), 4.2, coral);
        }
      }
    }

    ctx.restore(); // end clip
    ctx.restore(); // end dpr scale
  }, [
    canvasSize,
    isDark,
    showGrid,
    xDomain,
    yDomain,
    compiled,
    toolChapter,
    revealProgress,
    pulsePhase,
    limitC,
    limitDelta,
    showEpsilonDelta,
    limitData,
    x0,
    secantH,
    showDerivativeCurve,
    derivData,
    ch3Mode,
    ch3Features,
    rollerX,
    rollerData,
    newtonSteps,
    newtonProgress,
    boundA,
    boundB,
    subN,
    integralMethod,
    hoverCoord,
    dragTarget,
    mapCoords,
  ]);

  // Pointer interaction helpers
  const clientToCanvas = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const { toMathX, toMathY, toPxX, toPxY } = mapCoords(
      canvasSize.width,
      canvasSize.height
    );
    return {
      px,
      py,
      mathX: toMathX(px),
      mathY: toMathY(py),
      toPxX,
      toPxY,
    };
  };

  const handleZoom = (factor: number) => {
    const cx = (xDomain[0] + xDomain[1]) / 2;
    const cy = (yDomain[0] + yDomain[1]) / 2;
    const halfW = ((xDomain[1] - xDomain[0]) / 2) * factor;
    const halfH = ((yDomain[1] - yDomain[0]) / 2) * factor;
    if (halfW < 0.1 || halfW > 500) return;
    setXDomain([cx - halfW, cx + halfW]);
    setYDomain([cy - halfH, cy + halfH]);
  };

  const handleResetView = () => {
    setXDomain(activePreset.xDomain ?? [-6, 6]);
    setYDomain(activePreset.yDomain ?? [-5, 5]);
  };

  const handleResetAnimation = () => {
    pauseHoldRef.current = 0;
    rollerTrailRef.current = [];
    if (toolChapter === 1) {
      setLimitDelta(1.5);
    } else if (toolChapter === 2) {
      setSecantH(1.9);
    } else if (toolChapter === 3) {
      if (ch3Mode === 'roller') {
        setRollerX(xDomain[0] + (xDomain[1] - xDomain[0]) * 0.16);
        rollerDirRef.current = 1;
      } else {
        setNewtonProgress(0.05);
      }
    } else if (toolChapter === 4) {
      setSubN(1);
      subNFloatRef.current = 1;
    }
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    pauseHoldRef.current = 0;
    if (!isPlaying) {
      if (toolChapter === 2 && Math.abs(secantH) < 0.08) setSecantH(1.9);
      if (toolChapter === 3 && ch3Mode === 'newton' && newtonProgress >= newtonSteps.length - 1.05) {
        setNewtonProgress(0.05);
      }
      if (toolChapter === 4 && subN >= 78) {
        setSubN(2);
        subNFloatRef.current = 2;
      }
    }
    setIsPlaying((p) => !p);
  };

  const handleCycleSpeed = () => {
    setSpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 0.5 : 1));
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    handleZoom(e.deltaY > 0 ? 1.14 : 0.88);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = clientToCanvas(e.clientX, e.clientY);
    if (!pt) return;

    if (toolChapter === 2 && derivData) {
      if (Number.isFinite(derivData.y0)) {
        const distP = Math.hypot(pt.px - pt.toPxX(x0), pt.py - pt.toPxY(derivData.y0));
        if (distP < 24) {
          setIsPlaying(false);
          setDragTarget('x0');
          e.currentTarget.setPointerCapture(e.pointerId);
          return;
        }
      }
      if (Number.isFinite(derivData.qY)) {
        const distQ = Math.hypot(
          pt.px - pt.toPxX(derivData.qX),
          pt.py - pt.toPxY(derivData.qY)
        );
        if (distQ < 24) {
          setIsPlaying(false);
          setDragTarget('q');
          e.currentTarget.setPointerCapture(e.pointerId);
          return;
        }
      }
    }

    if (toolChapter === 1) {
      if (Math.abs(pt.px - pt.toPxX(limitC)) < 16) {
        setDragTarget('c');
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }

    if (toolChapter === 3 && ch3Mode === 'roller' && rollerData && Number.isFinite(rollerData.y)) {
      const distR = Math.hypot(
        pt.px - pt.toPxX(rollerData.x),
        pt.py - pt.toPxY(rollerData.y)
      );
      if (distR < 26) {
        setIsPlaying(false);
        setDragTarget('roller');
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }

    if (toolChapter === 4) {
      const py0 = pt.toPxY(0);
      if (Math.hypot(pt.px - pt.toPxX(boundA), pt.py - py0) < 20) {
        setDragTarget('a');
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
      if (Math.hypot(pt.px - pt.toPxX(boundB), pt.py - py0) < 20) {
        setDragTarget('b');
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }

    setDragTarget('pan');
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      xDomain,
      yDomain,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = clientToCanvas(e.clientX, e.clientY);
    if (!pt) return;

    const fy = compiled.error ? NaN : compiled.evalF(pt.mathX);
    setHoverCoord({ x: pt.mathX, y: pt.mathY, fy });

    if (dragTarget === 'x0') {
      const clamped = Math.max(xDomain[0], Math.min(xDomain[1], pt.mathX));
      setX0(Number(clamped.toFixed(2)));
      return;
    }
    if (dragTarget === 'q') {
      const nextH = pt.mathX - x0;
      setSecantH(Number(Math.max(-3.5, Math.min(3.5, nextH)).toFixed(2)));
      return;
    }
    if (dragTarget === 'c') {
      const clamped = Math.max(xDomain[0], Math.min(xDomain[1], pt.mathX));
      setLimitC(Number((Math.round(clamped * 4) / 4).toFixed(2)));
      return;
    }
    if (dragTarget === 'roller') {
      const clamped = Math.max(xDomain[0], Math.min(xDomain[1], pt.mathX));
      const val = Number(clamped.toFixed(2));
      setRollerX(val);
      if (!compiled.error) {
        const ry = compiled.evalF(val);
        const rsl = compiled.evalDf(val);
        if (Number.isFinite(ry) && Number.isFinite(rsl)) {
          const trail = rollerTrailRef.current;
          trail.push({ x: val, y: ry, slope: rsl });
          if (trail.length > 36) trail.shift();
        }
      }
      return;
    }
    if (dragTarget === 'a') {
      setBoundA(Number((Math.round(pt.mathX * 4) / 4).toFixed(2)));
      return;
    }
    if (dragTarget === 'b') {
      setBoundB(Number((Math.round(pt.mathX * 4) / 4).toFixed(2)));
      return;
    }

    if (dragTarget === 'pan' && dragStartRef.current) {
      const dxPx = e.clientX - dragStartRef.current.clientX;
      const dyPx = e.clientY - dragStartRef.current.clientY;
      const plotW = Math.max(10, canvasSize.width - PAD * 2);
      const plotH = Math.max(10, canvasSize.height - PAD * 2);
      const xSpan = dragStartRef.current.xDomain[1] - dragStartRef.current.xDomain[0];
      const ySpan = dragStartRef.current.yDomain[1] - dragStartRef.current.yDomain[0];
      const dxMath = (dxPx / plotW) * xSpan;
      const dyMath = (dyPx / plotH) * ySpan;
      setXDomain([
        dragStartRef.current.xDomain[0] - dxMath,
        dragStartRef.current.xDomain[1] - dxMath,
      ]);
      setYDomain([
        dragStartRef.current.yDomain[0] + dyMath,
        dragStartRef.current.yDomain[1] + dyMath,
      ]);
    }
  };

  const handlePointerUp = () => {
    setDragTarget('none');
    dragStartRef.current = null;
  };

  const insertSymbol = (insert: string, cursorBack = 0) => {
    const el = inputRef.current;
    if (!el) {
      setExpr((prev) => prev + insert);
      return;
    }
    const start = el.selectionStart ?? expr.length;
    const end = el.selectionEnd ?? expr.length;
    const next = expr.slice(0, start) + insert + expr.slice(end);
    setExpr(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + insert.length - cursorBack;
      el.setSelectionRange(pos, pos);
    });
  };

  const playButtonLabel =
    toolChapter === 1
      ? isPlaying
        ? 'Jeda'
        : 'Putar Pendekatan'
      : toolChapter === 2
      ? isPlaying
        ? 'Jeda'
        : 'Putar h → 0'
      : toolChapter === 3
      ? isPlaying
        ? 'Jeda'
        : ch3Mode === 'newton'
        ? 'Putar Newton'
        : 'Putar Kurva'
      : isPlaying
      ? 'Jeda'
      : 'Perhalus Luas';

  return (
    <div className="flex flex-col h-full bg-[#FAFAF9] dark:bg-[#0B0D12] text-[#111827] dark:text-[#F8FAFC]">
      {/* 1. Clean Single-Line Formula Input Bar */}
      <div
        ref={keypadRef}
        className="relative px-4 py-2.5 border-b border-[#E5E7EB] dark:border-[#1E2430] bg-white dark:bg-[#11151E] shrink-0"
      >
        <div className="flex items-center gap-2.5">
          <label
            htmlFor="custom-fn-input"
            className="font-mono text-sm font-semibold text-[#E05A47] dark:text-[#F06A57] shrink-0 select-none"
          >
            f(x) =
          </label>
          <input
            ref={inputRef}
            id="custom-fn-input"
            type="text"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            placeholder="Ketik fungsi, misal: x^2 atau sin(x)/x"
            spellCheck={false}
            className="flex-1 min-w-0 px-3 py-1.5 text-sm font-mono rounded-lg border border-[#E5E7EB] dark:border-[#242B38] bg-[#FAFAF9] dark:bg-[#0B0D12] text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E05A47] dark:focus:border-[#F06A57] transition-colors"
          />

          {!compiled.error && compiled.latex && (
            <div className="hidden xl:block max-w-[180px] overflow-x-auto text-xs text-[#4B5563] dark:text-[#94A3B8] shrink-0 px-1.5">
              <MathFormula latex={compiled.latex} />
            </div>
          )}

          <button
            type="button"
            onClick={() => setKeypadOpen((v) => !v)}
            title="Papan tombol matematika"
            aria-label="Buka papan tombol matematika"
            aria-expanded={keypadOpen}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors shrink-0 cursor-pointer ${
              keypadOpen
                ? 'border-[#E05A47] bg-[#E05A47]/10 text-[#E05A47] dark:border-[#F06A57] dark:text-[#F06A57]'
                : 'border-[#E5E7EB] dark:border-[#242B38] bg-[#FAFAF9] dark:bg-[#0B0D12] text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span className="hidden sm:inline font-mono">⌨</span>
          </button>
        </div>

        {compiled.error && (
          <p className="mt-1.5 text-xs text-[#DC2626] dark:text-[#F87171]">
            {compiled.error}
          </p>
        )}

        {/* Popover Math Keypad */}
        {keypadOpen && (
          <div className="absolute right-4 top-full mt-1.5 z-30 w-[340px] max-w-[calc(100%-2rem)] rounded-xl border border-[#E5E7EB] dark:border-[#242B38] bg-white dark:bg-[#11151E] shadow-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#111827] dark:text-[#F8FAFC]">
                Rumus Cepat &amp; Simbol
              </span>
              <button
                type="button"
                onClick={() => setKeypadOpen(false)}
                aria-label="Tutup papan matematika"
                className="p-1 rounded text-[#6B7280] hover:text-[#111827] dark:hover:text-[#F8FAFC] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {QUICK_FORMULAS.map((qf) => (
                <button
                  key={qf.label}
                  type="button"
                  onClick={() => {
                    setExpr(qf.expr);
                    setKeypadOpen(false);
                  }}
                  className={`px-2 py-1 text-[11px] font-mono rounded-md border transition-colors truncate cursor-pointer ${
                    expr.replace(/\s+/g, '') === qf.expr.replace(/\s+/g, '')
                      ? 'border-[#E05A47] bg-[#E05A47]/10 text-[#E05A47] dark:text-[#F06A57]'
                      : 'border-[#E5E7EB] dark:border-[#242B38] bg-[#FAFAF9] dark:bg-[#0B0D12] text-[#374151] dark:text-[#CBD5E1] hover:border-[#E05A47]'
                  }`}
                >
                  {qf.label}
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1E2430] flex flex-wrap gap-1.5">
              {QUICK_SYMBOLS.map((sym) => (
                <button
                  key={sym.label}
                  type="button"
                  onClick={() => insertSymbol(sym.insert, sym.cursorBack)}
                  className="px-2.5 py-1 text-xs font-mono rounded-md border border-[#E5E7EB] dark:border-[#242B38] bg-white dark:bg-[#0B0D12] text-[#374151] dark:text-[#CBD5E1] hover:border-[#E05A47] hover:text-[#E05A47] dark:hover:text-[#F06A57] transition-colors cursor-pointer"
                >
                  {sym.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Expressive, Clean 60fps HTML5 Canvas Stage */}
      <div
        ref={canvasBoxRef}
        className="relative flex-1 min-h-[380px] lg:min-h-[65%] bg-[#FAFAF9] dark:bg-[#0B0D12] overflow-hidden"
      >
        {/* Single Compact Top-Left Key Metric Chip */}
        <div className="pointer-events-none absolute top-3 left-3 z-10 max-w-[calc(100%-148px)]">
          <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1.5 rounded-lg bg-white/94 dark:bg-[#11151E]/94 backdrop-blur-md border border-[#E5E7EB] dark:border-[#1E2430] shadow-xs text-xs">
            {toolChapter === 1 && limitData && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0284C7] dark:bg-[#22D3EE]" />
                  <span className="text-[#6B7280] dark:text-[#94A3B8]">Kiri</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatMathVal(limitData.leftLimit, 2)}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#E05A47] dark:bg-[#F06A57]" />
                  <span className="text-[#6B7280] dark:text-[#94A3B8]">Kanan</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatMathVal(limitData.rightLimit, 2)}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-[#6B7280] dark:text-[#94A3B8]">Limit</span>
                  <span className="font-mono font-semibold tabular-nums text-[#059669] dark:text-[#34D399]">
                    {formatMathVal(limitData.twoSided, 2)}
                  </span>
                </span>
              </>
            )}

            {toolChapter === 2 && derivData && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#059669] dark:bg-[#34D399]" />
                  <span className="text-[#6B7280] dark:text-[#94A3B8]">Singgung</span>
                  <span className="font-mono font-semibold tabular-nums text-[#059669] dark:text-[#34D399]">
                    {formatMathVal(derivData.slope, 2)}
                  </span>
                </span>
                {Math.abs(secantH) >= 0.06 && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#D97706] dark:bg-[#FBBF24]" />
                    <span className="text-[#6B7280] dark:text-[#94A3B8]">Sekan</span>
                    <span className="font-mono font-semibold tabular-nums text-[#D97706] dark:text-[#FBBF24]">
                      {formatMathVal(derivData.secantSlope, 2)}
                    </span>
                  </span>
                )}
              </>
            )}

            {toolChapter === 3 && (
              <>
                {ch3Mode === 'roller' && rollerData && (
                  <span className="inline-flex items-center gap-2">
                    <span className="text-[#6B7280] dark:text-[#94A3B8]">
                      Gradien f′({rollerData.x.toFixed(1)})
                    </span>
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        Math.abs(rollerData.slope) <= 0.14
                          ? 'text-[#D97706] dark:text-[#FBBF24]'
                          : rollerData.slope > 0
                          ? 'text-[#059669] dark:text-[#34D399]'
                          : 'text-[#E05A47] dark:text-[#F06A57]'
                      }`}
                    >
                      {formatMathVal(rollerData.slope, 2)}
                    </span>
                  </span>
                )}
                {ch3Mode === 'newton' && newtonSteps.length > 0 && (
                  <span className="inline-flex items-center gap-2">
                    <span className="text-[#6B7280] dark:text-[#94A3B8]">
                      Tebakan akar
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-[#059669] dark:text-[#34D399]">
                      x ≈{' '}
                      {newtonSteps[
                        Math.min(Math.ceil(newtonProgress), newtonSteps.length - 1)
                      ].x.toFixed(4)}
                    </span>
                  </span>
                )}
              </>
            )}

            {toolChapter === 4 && integralData && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#059669] dark:bg-[#34D399]" />
                  <span className="text-[#6B7280] dark:text-[#94A3B8]">
                    {integralMethod === 'exact' ? 'Luas Eksak' : `Taksiran (n=${subN})`}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-[#059669] dark:text-[#34D399]">
                    {integralData.approx.toFixed(3)}
                  </span>
                </span>
                {integralMethod !== 'exact' && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-12 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#1E2430] overflow-hidden">
                      <span
                        className="block h-full bg-[#059669] dark:bg-[#34D399] transition-all duration-150"
                        style={{ width: `${integralData.accuracyPct}%` }}
                      />
                    </span>
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-[#4B5563] dark:text-[#CBD5E1]">
                      {integralData.accuracyPct.toFixed(0)}%
                    </span>
                  </span>
                )}
              </>
            )}
          </div>
        </div>

        {/* Top-Right Compact Zoom/Reset Controls */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-0.5 bg-white/94 dark:bg-[#11151E]/94 backdrop-blur-md border border-[#E5E7EB] dark:border-[#1E2430] rounded-lg p-0.5 shadow-xs">
          <button
            type="button"
            onClick={() => handleZoom(0.78)}
            title="Perbesar grafik"
            aria-label="Perbesar grafik"
            className="p-1.5 rounded-md text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] hover:bg-[#F3F4F6] dark:hover:bg-[#1E2430] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(1.28)}
            title="Perkecil grafik"
            aria-label="Perkecil grafik"
            className="p-1.5 rounded-md text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] hover:bg-[#F3F4F6] dark:hover:bg-[#1E2430] cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            title="Tampilkan/sembunyikan kisi"
            aria-label="Alihkan kisi koordinat"
            className={`p-1.5 rounded-md cursor-pointer ${
              showGrid
                ? 'text-[#E05A47] dark:text-[#F06A57] bg-[#E05A47]/10'
                : 'text-[#4B5563] dark:text-[#94A3B8] hover:bg-[#F3F4F6] dark:hover:bg-[#1E2430]'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            title="Reset tampilan koordinat"
            aria-label="Atur ulang tampilan koordinat"
            className="p-1.5 rounded-md text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] hover:bg-[#F3F4F6] dark:hover:bg-[#1E2430] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Compact Bottom-Center Playback Bar */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 px-1.5 py-1 rounded-xl bg-white/95 dark:bg-[#11151E]/95 backdrop-blur-md border border-[#E5E7EB] dark:border-[#1E2430] shadow-md">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#E05A47] hover:bg-[#C94836] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{playButtonLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleCycleSpeed}
            title="Ubah kecepatan animasi (0.5x / 1x / 2x)"
            className="px-2 py-1 rounded-lg text-[11px] font-mono tabular-nums font-semibold text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] hover:bg-[#F3F4F6] dark:hover:bg-[#1E2430] transition-colors cursor-pointer"
          >
            {speed}x
          </button>

          <button
            type="button"
            onClick={handleResetAnimation}
            title="Ulangi animasi"
            aria-label="Ulangi animasi dari awal"
            className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] hover:bg-[#F3F4F6] dark:hover:bg-[#1E2430] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Subtle Hover Coordinate Pill */}
        {hoverCoord && (
          <div className="pointer-events-none hidden sm:block absolute bottom-3 right-3 z-10 px-2 py-1 rounded-md bg-white/90 dark:bg-[#11151E]/90 border border-[#E5E7EB] dark:border-[#1E2430] text-[11px] font-mono tabular-nums text-[#6B7280] dark:text-[#94A3B8]">
            x={hoverCoord.x.toFixed(1)}
            {Number.isFinite(hoverCoord.fy) && (
              <span className="ml-1.5 font-semibold text-[#E05A47] dark:text-[#F06A57]">
                y={hoverCoord.fy.toFixed(2)}
              </span>
            )}
          </div>
        )}

        {/* The 60fps HTML5 Canvas */}
        <canvas
          ref={canvasRef}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            setHoverCoord(null);
            handlePointerUp();
          }}
          className={`w-full h-full block select-none touch-none ${
            dragTarget === 'pan'
              ? 'cursor-grabbing'
              : dragTarget !== 'none'
              ? 'cursor-ew-resize'
              : 'cursor-crosshair'
          }`}
        />
      </div>

      {/* 3. Plain-Indonesian Visual Caption + Clean Horizontal Parameter Controls */}
      <div className="shrink-0 border-t border-[#E5E7EB] dark:border-[#1E2430] bg-white dark:bg-[#11151E] px-4 py-3 space-y-2.5 max-h-[36%] overflow-y-auto">
        <p className="text-xs leading-relaxed text-[#374151] dark:text-[#CBD5E1] bg-[#FAFAF9] dark:bg-[#0B0D12] border border-[#E5E7EB] dark:border-[#1E2430] rounded-lg px-3 py-2">
          {visualSummary}
        </p>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#F3F4F6] dark:bg-[#0B0D12] border border-[#E5E7EB] dark:border-[#1E2430] overflow-x-auto">
            {(
              [
                { id: 1, label: 'Limit' },
                { id: 2, label: 'Turunan' },
                { id: 3, label: 'Kurva & Akar' },
                { id: 4, label: 'Integral' },
              ] as Array<{ id: 1 | 2 | 3 | 4; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  pauseHoldRef.current = 0;
                  rollerTrailRef.current = [];
                  setToolChapter(tab.id);
                  setIsPlaying(!prefersReducedMotion);
                  setDetailsOpen(false);
                }}
                className={`px-2.5 py-1 text-[11.5px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  toolChapter === tab.id
                    ? 'bg-[#E05A47] text-white shadow-2xs'
                    : 'text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {toolChapter === 1 && (
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs text-[#4B5563] dark:text-[#94A3B8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showEpsilonDelta}
                  onChange={(e) => setShowEpsilonDelta(e.target.checked)}
                  className="accent-[#0284C7]"
                />
                <span>Pita ε–δ</span>
              </label>
              <button
                type="button"
                onClick={() => setDetailsOpen((o) => !o)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5563] dark:text-[#94A3B8] hover:text-[#E05A47] dark:hover:text-[#F06A57] cursor-pointer"
              >
                <span>Tabel</span>
                {detailsOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          )}

          {toolChapter === 2 && (
            <label className="inline-flex items-center gap-1.5 text-xs text-[#4B5563] dark:text-[#94A3B8] cursor-pointer">
              <input
                type="checkbox"
                checked={showDerivativeCurve}
                onChange={(e) => setShowDerivativeCurve(e.target.checked)}
                className="accent-[#059669]"
              />
              <span>Kurva f′(x)</span>
            </label>
          )}

          {toolChapter === 3 && (
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center p-0.5 rounded-md bg-[#F3F4F6] dark:bg-[#0B0D12] border border-[#E5E7EB] dark:border-[#1E2430]">
                <button
                  type="button"
                  onClick={() => {
                    pauseHoldRef.current = 0;
                    rollerTrailRef.current = [];
                    setCh3Mode('roller');
                    setIsPlaying(!prefersReducedMotion);
                  }}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer ${
                    ch3Mode === 'roller'
                      ? 'bg-white dark:bg-[#1E2430] text-[#111827] dark:text-[#F8FAFC] shadow-2xs'
                      : 'text-[#4B5563] dark:text-[#94A3B8]'
                  }`}
                >
                  Naik/Turun
                </button>
                <button
                  type="button"
                  onClick={() => {
                    pauseHoldRef.current = 0;
                    setCh3Mode('newton');
                    setNewtonProgress(0.05);
                    setIsPlaying(!prefersReducedMotion);
                  }}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer ${
                    ch3Mode === 'newton'
                      ? 'bg-white dark:bg-[#1E2430] text-[#111827] dark:text-[#F8FAFC] shadow-2xs'
                      : 'text-[#4B5563] dark:text-[#94A3B8]'
                  }`}
                >
                  Cari Akar (Newton)
                </button>
              </div>
              <button
                type="button"
                onClick={() => setDetailsOpen((o) => !o)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5563] dark:text-[#94A3B8] hover:text-[#E05A47] cursor-pointer"
              >
                <span>Titik</span>
                {detailsOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          )}

          {toolChapter === 4 && (
            <button
              type="button"
              onClick={() => setDetailsOpen((o) => !o)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5563] dark:text-[#94A3B8] hover:text-[#E05A47] cursor-pointer"
            >
              <span>Metode</span>
              {detailsOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>

        {/* Horizontal Sliders per Chapter */}
        {toolChapter === 1 && limitData && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <div className="flex justify-between font-medium text-[#374151] dark:text-[#CBD5E1] mb-1">
                  <label htmlFor="lim-c">Titik target x = c</label>
                  <span className="font-mono tabular-nums text-[#E05A47] dark:text-[#F06A57]">
                    c = {limitC}
                  </span>
                </div>
                <input
                  id="lim-c"
                  type="range"
                  min={Math.ceil(xDomain[0])}
                  max={Math.floor(xDomain[1])}
                  step={0.25}
                  value={limitC}
                  onChange={(e) => setLimitC(parseFloat(e.target.value))}
                  className="w-full workbench-slider"
                />
              </div>

              <div>
                <div className="flex justify-between font-medium text-[#374151] dark:text-[#CBD5E1] mb-1">
                  <label htmlFor="lim-delta">Jarak pendekatan (δ)</label>
                  <span className="font-mono tabular-nums text-[#0284C7] dark:text-[#22D3EE]">
                    δ = {limitDelta.toFixed(2)}
                  </span>
                </div>
                <input
                  id="lim-delta"
                  type="range"
                  min={0.02}
                  max={2}
                  step={0.01}
                  value={limitDelta}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setLimitDelta(parseFloat(e.target.value));
                  }}
                  className="w-full workbench-slider workbench-slider-teal"
                />
              </div>
            </div>

            {detailsOpen && (
              <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1E2430] overflow-x-auto">
                <table className="w-full text-[11.5px] font-mono tabular-nums">
                  <thead>
                    <tr className="text-[#6B7280] dark:text-[#94A3B8] border-b border-[#E5E7EB] dark:border-[#1E2430]">
                      <th className="py-1 text-left font-medium">x (kiri)</th>
                      <th className="py-1 text-right font-medium pr-3">f(x)</th>
                      <th className="py-1 text-left font-medium pl-3 border-l border-[#E5E7EB] dark:border-[#1E2430]">
                        x (kanan)
                      </th>
                      <th className="py-1 text-right font-medium">f(x)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[0, 1, 2].map((row) => (
                      <tr
                        key={row}
                        className="border-b border-[#E5E7EB]/60 dark:border-[#1E2430]/60 last:border-b-0"
                      >
                        <td className="py-1 text-[#0284C7] dark:text-[#22D3EE]">
                          {limitData.leftTable[row].x.toFixed(3)}
                        </td>
                        <td className="py-1 text-right pr-3">
                          {formatMathVal(limitData.leftTable[row].y, 3)}
                        </td>
                        <td className="py-1 pl-3 border-l border-[#E5E7EB] dark:border-[#1E2430] text-[#E05A47] dark:text-[#F06A57]">
                          {limitData.rightTable[row].x.toFixed(3)}
                        </td>
                        <td className="py-1 text-right">
                          {formatMathVal(limitData.rightTable[row].y, 3)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {toolChapter === 2 && derivData && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <div className="flex justify-between font-medium text-[#374151] dark:text-[#CBD5E1] mb-1">
                <label htmlFor="deriv-x0-slider">Titik singgung P (x₀)</label>
                <span className="font-mono tabular-nums text-[#059669] dark:text-[#34D399]">
                  x₀ = {x0.toFixed(2)}
                </span>
              </div>
              <input
                id="deriv-x0-slider"
                type="range"
                min={xDomain[0]}
                max={xDomain[1]}
                step={0.05}
                value={x0}
                onChange={(e) => setX0(parseFloat(e.target.value))}
                className="w-full workbench-slider workbench-slider-teal"
              />
            </div>

            <div>
              <div className="flex justify-between font-medium text-[#374151] dark:text-[#CBD5E1] mb-1">
                <label htmlFor="deriv-h-slider">Jarak titik Q (h)</label>
                <span className="font-mono tabular-nums text-[#D97706] dark:text-[#FBBF24]">
                  h = {secantH.toFixed(2)}
                </span>
              </div>
              <input
                id="deriv-h-slider"
                type="range"
                min={-2.5}
                max={2.5}
                step={0.02}
                value={secantH}
                onChange={(e) => {
                  setIsPlaying(false);
                  setSecantH(parseFloat(e.target.value));
                }}
                className="w-full workbench-slider"
              />
            </div>
          </div>
        )}

        {toolChapter === 3 && (
          <div className="space-y-2.5 text-xs">
            {ch3Mode === 'roller' ? (
              <div>
                <div className="flex justify-between font-medium text-[#374151] dark:text-[#CBD5E1] mb-1">
                  <label htmlFor="roller-x-slider">Posisi titik di kurva</label>
                  <span className="font-mono tabular-nums text-[#E05A47] dark:text-[#F06A57]">
                    x = {rollerX.toFixed(2)}
                  </span>
                </div>
                <input
                  id="roller-x-slider"
                  type="range"
                  min={xDomain[0]}
                  max={xDomain[1]}
                  step={0.04}
                  value={rollerX}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setRollerX(parseFloat(e.target.value));
                  }}
                  className="w-full workbench-slider"
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="flex items-center gap-2">
                  <label htmlFor="nw-x0" className="text-[#4B5563] dark:text-[#94A3B8]">
                    Tebakan awal x₀:
                  </label>
                  <input
                    id="nw-x0"
                    type="number"
                    step={0.1}
                    value={newtonX0}
                    onChange={(e) => {
                      setNewtonX0(parseFloat(e.target.value) || 0);
                      setNewtonProgress(0.05);
                    }}
                    className="w-20 px-2 py-1 font-mono text-xs rounded-md border border-[#E5E7EB] dark:border-[#242B38] bg-[#FAFAF9] dark:bg-[#0B0D12]"
                  />
                </div>
                <div>
                  <div className="flex justify-between font-medium text-[#374151] dark:text-[#CBD5E1] mb-1">
                    <label htmlFor="nw-step-slider">Langkah iterasi</label>
                    <span className="font-mono tabular-nums text-[#059669] dark:text-[#34D399]">
                      n = {Math.floor(newtonProgress)}
                    </span>
                  </div>
                  <input
                    id="nw-step-slider"
                    type="range"
                    min={0}
                    max={Math.max(1, newtonSteps.length - 1)}
                    step={0.1}
                    value={newtonProgress}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setNewtonProgress(parseFloat(e.target.value));
                    }}
                    className="w-full workbench-slider workbench-slider-teal"
                  />
                </div>
              </div>
            )}

            {detailsOpen && (
              <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1E2430] grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {ch3Features.length === 0 ? (
                  <p className="text-[#6B7280] dark:text-[#94A3B8]">
                    Tidak ada puncak, lembah, atau titik belok pada rentang ini.
                  </p>
                ) : (
                  ch3Features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between px-2.5 py-1 rounded-md border border-[#E5E7EB] dark:border-[#1E2430] bg-[#FAFAF9] dark:bg-[#0B0D12]"
                    >
                      <span
                        className={
                          feat.kind === 'max'
                            ? 'text-[#059669] dark:text-[#34D399] font-medium'
                            : feat.kind === 'min'
                            ? 'text-[#E05A47] dark:text-[#F06A57] font-medium'
                            : 'text-[#D97706] dark:text-[#FBBF24] font-medium'
                        }
                      >
                        {feat.kind === 'max'
                          ? 'Maksimum'
                          : feat.kind === 'min'
                          ? 'Minimum'
                          : 'Titik Belok'}
                      </span>
                      <span className="font-mono tabular-nums text-[#4B5563] dark:text-[#94A3B8]">
                        ({feat.x.toFixed(2)}, {feat.y.toFixed(2)})
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {toolChapter === 4 && integralData && (
          <div className="space-y-2.5 text-xs">
            <div className="grid grid-cols-12 gap-3 items-center">
              <div className="col-span-3">
                <label
                  htmlFor="int-a"
                  className="block text-[11px] text-[#6B7280] dark:text-[#94A3B8] mb-0.5"
                >
                  Batas kiri a
                </label>
                <input
                  id="int-a"
                  type="number"
                  step={0.25}
                  value={boundA}
                  onChange={(e) => setBoundA(parseFloat(e.target.value) || 0)}
                  className="w-full px-2 py-1 font-mono text-xs rounded-md border border-[#E5E7EB] dark:border-[#242B38] bg-[#FAFAF9] dark:bg-[#0B0D12]"
                />
              </div>

              <div className="col-span-3">
                <label
                  htmlFor="int-b"
                  className="block text-[11px] text-[#6B7280] dark:text-[#94A3B8] mb-0.5"
                >
                  Batas kanan b
                </label>
                <input
                  id="int-b"
                  type="number"
                  step={0.25}
                  value={boundB}
                  onChange={(e) => setBoundB(parseFloat(e.target.value) || 0)}
                  className="w-full px-2 py-1 font-mono text-xs rounded-md border border-[#E5E7EB] dark:border-[#242B38] bg-[#FAFAF9] dark:bg-[#0B0D12]"
                />
              </div>

              <div className="col-span-6">
                <div className="flex justify-between font-medium text-[#374151] dark:text-[#CBD5E1] mb-1">
                  <label htmlFor="int-n">Jumlah kotak (n)</label>
                  <span className="font-mono tabular-nums text-[#059669] dark:text-[#34D399]">
                    n = {subN}
                  </span>
                </div>
                <input
                  id="int-n"
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={subN}
                  onChange={(e) => {
                    setIsPlaying(false);
                    const v = parseInt(e.target.value, 10);
                    setSubN(v);
                    subNFloatRef.current = v;
                  }}
                  disabled={integralMethod === 'exact'}
                  className="w-full workbench-slider workbench-slider-teal disabled:opacity-40"
                />
              </div>
            </div>

            {detailsOpen && (
              <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1E2430] flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'left', label: 'Kotak Kiri' },
                    { id: 'right', label: 'Kotak Kanan' },
                    { id: 'midpoint', label: 'Titik Tengah' },
                    { id: 'trapezoidal', label: 'Trapesium' },
                    { id: 'exact', label: 'Luas Eksak' },
                  ] as Array<{ id: IntegralMethod; label: string }>
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setIntegralMethod(m.id)}
                    className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                      integralMethod === m.id
                        ? 'border-[#E05A47] bg-[#E05A47]/10 text-[#E05A47] dark:border-[#F06A57] dark:text-[#F06A57]'
                        : 'border-[#E5E7EB] dark:border-[#242B38] bg-[#FAFAF9] dark:bg-[#0B0D12] text-[#4B5563] dark:text-[#94A3B8]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
