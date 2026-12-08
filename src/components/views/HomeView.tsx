import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { CURRICULUM } from '../../data/curriculum';
import { GraphPresetSpec } from '../../types/curriculum';
import { MathFormula, RichMathText } from '../MathFormula';
import { buildFunctionPaths, createMapper, getNiceTicks } from '../sandboxes/svgPlotUtils';

type PreviewMode = 'derivative' | 'limit' | 'integral';

interface HomeViewProps {
  completedIds: Set<string>;
  onStartSimulation: () => void;
  onOpenCustomFormula: (preset?: GraphPresetSpec) => void;
  onOpenChapterSection: (sectionId: string, preset?: GraphPresetSpec) => void;
  onOpenSyllabus: () => void;
}

const PLOT_W = 540;
const PLOT_H = 264;
const PLOT_PAD = 30;

export const HomeView: React.FC<HomeViewProps> = ({
  completedIds,
  onStartSimulation,
  onOpenCustomFormula,
  onOpenChapterSection,
  onOpenSyllabus,
}) => {
  const [mode, setMode] = useState<PreviewMode>('derivative');
  const [isPlaying, setIsPlaying] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [derivX0, setDerivX0] = useState(1.1);
  const [derivA, setDerivA] = useState(1.6);
  const [derivB, setDerivB] = useState(1.2);

  const [limitC, setLimitC] = useState(1.0);
  const [limitDelta, setLimitDelta] = useState(0.55);
  const [limitA, setLimitA] = useState(2.0);

  const [intB, setIntB] = useState(3.2);
  const [intN, setIntN] = useState(10);
  const [intA, setIntA] = useState(1.1);

  const phaseRef = useRef(0);
  const lastRenderedRef = useRef<number>(NaN);

  // Smooth 60fps requestAnimationFrame loop for the live hero preview (auto-pauses when tab hidden)
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();
    lastRenderedRef.current = NaN;

    const tick = (now: number) => {
      if (document.hidden) {
        lastTs = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      phaseRef.current += dt;

      if (mode === 'derivative') {
        const nextX = Number((2.6 * Math.sin(phaseRef.current * 0.72)).toFixed(2));
        if (nextX !== lastRenderedRef.current) {
          lastRenderedRef.current = nextX;
          setDerivX0(nextX);
        }
      } else if (mode === 'limit') {
        const cycle = (phaseRef.current * 0.36) % 1;
        const eased = Math.pow(1 - cycle, 1.85);
        const nextDelta = Number((0.06 + eased * 1.54).toFixed(2));
        if (nextDelta !== lastRenderedRef.current) {
          lastRenderedRef.current = nextDelta;
          setLimitDelta(nextDelta);
        }
      } else {
        const cycle = (phaseRef.current * 0.28) % 1;
        const nextN = Math.max(2, Math.min(40, Math.round(2 + cycle * 38)));
        if (nextN !== lastRenderedRef.current) {
          lastRenderedRef.current = nextN;
          setIntN(nextN);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, mode]);

  const handleReset = () => {
    phaseRef.current = 0;
    if (mode === 'derivative') {
      setDerivX0(1.1);
      setDerivA(1.6);
      setDerivB(1.2);
    } else if (mode === 'limit') {
      setLimitC(1.0);
      setLimitDelta(0.55);
      setLimitA(2.0);
    } else {
      setIntB(3.2);
      setIntN(10);
      setIntA(1.1);
    }
  };

  const bounds = useMemo(() => {
    if (mode === 'derivative') {
      return {
        xMin: -4.2,
        xMax: 4.2,
        yMin: -2.6,
        yMax: 4.2,
        width: PLOT_W,
        height: PLOT_H,
        pad: PLOT_PAD,
      };
    }
    if (mode === 'limit') {
      return {
        xMin: -4.2,
        xMax: 5.2,
        yMin: -1.0,
        yMax: 4.4,
        width: PLOT_W,
        height: PLOT_H,
        pad: PLOT_PAD,
      };
    }
    return {
      xMin: -1.2,
      xMax: 5.2,
      yMin: -0.6,
      yMax: 3.8,
      width: PLOT_W,
      height: PLOT_H,
      pad: PLOT_PAD,
    };
  }, [mode]);

  const mapper = useMemo(() => createMapper(bounds), [bounds]);
  const xTicks = useMemo(
    () => getNiceTicks(bounds.xMin, bounds.xMax, 6),
    [bounds.xMin, bounds.xMax]
  );
  const yTicks = useMemo(
    () => getNiceTicks(bounds.yMin, bounds.yMax, 5),
    [bounds.yMin, bounds.yMax]
  );

  const evalFn = useMemo(() => {
    if (mode === 'derivative') {
      return (x: number) => derivA * Math.sin(derivB * x) + 0.15 * x * x;
    }
    if (mode === 'limit') {
      return (x: number) => {
        const d = x - limitC;
        if (Math.abs(d) < 1e-6) return NaN;
        return (limitA * Math.sin(d)) / d + 0.8;
      };
    }
    return (x: number) => intA * Math.cos(0.7 * x) + 1.8;
  }, [mode, derivA, derivB, limitC, limitA, intA]);

  const curvePaths = useMemo(
    () => buildFunctionPaths(evalFn, bounds, 260),
    [evalFn, bounds]
  );

  const derivativeData = useMemo(() => {
    const y0 = derivA * Math.sin(derivB * derivX0) + 0.15 * derivX0 * derivX0;
    const slope = derivA * derivB * Math.cos(derivB * derivX0) + 0.3 * derivX0;
    const tx1 = bounds.xMin;
    const tx2 = bounds.xMax;
    const ty1 = y0 + slope * (tx1 - derivX0);
    const ty2 = y0 + slope * (tx2 - derivX0);
    return { y0, slope, tx1, ty1, tx2, ty2 };
  }, [derivA, derivB, derivX0, bounds.xMin, bounds.xMax]);

  const limitData = useMemo(() => {
    const leftX = limitC - limitDelta;
    const rightX = limitC + limitDelta;
    const leftY = (limitA * Math.sin(-limitDelta)) / -limitDelta + 0.8;
    const rightY = (limitA * Math.sin(limitDelta)) / limitDelta + 0.8;
    const exactLimit = limitA + 0.8;
    return { leftX, rightX, leftY, rightY, exactLimit };
  }, [limitC, limitDelta, limitA]);

  const integralData = useMemo(() => {
    const aBound = 0;
    const bBound = intB;
    const dx = (bBound - aBound) / intN;
    const rects: Array<{ x: number; w: number; h: number }> = [];
    let riemannSum = 0;
    for (let i = 0; i < intN; i++) {
      const midX = aBound + (i + 0.5) * dx;
      const h = intA * Math.cos(0.7 * midX) + 1.8;
      riemannSum += h * dx;
      rects.push({ x: aBound + i * dx, w: dx, h });
    }
    const exactArea =
      (intA / 0.7) * (Math.sin(0.7 * bBound) - Math.sin(0.7 * aBound)) +
      1.8 * (bBound - aBound);
    const errorPct =
      Math.abs(exactArea) > 1e-6
        ? Math.abs((riemannSum - exactArea) / exactArea) * 100
        : 0;
    return { aBound, bBound, rects, riemannSum, exactArea, errorPct };
  }, [intB, intN, intA]);

  const handleLaunchActivePreview = () => {
    if (mode === 'derivative') {
      onOpenChapterSection('2.2', {
        expr: `${derivA}*sin(${derivB}*x) + 0.15*x^2`,
        label: 'Pratinjau Garis Singgung',
        chapterTool: 2,
        x0: derivX0,
        xDomain: [-5, 5],
        yDomain: [-3, 5],
      });
    } else if (mode === 'limit') {
      onOpenChapterSection('1.4', {
        expr: `${limitA}*sin(x - ${limitC})/(x - ${limitC}) + 0.8`,
        label: 'Pratinjau Limit Trigonometri',
        chapterTool: 1,
        c: limitC,
        delta: limitDelta,
        xDomain: [-5, 6],
        yDomain: [-1.5, 4.5],
      });
    } else {
      onOpenChapterSection('4.2', {
        expr: `${intA}*cos(0.7*x) + 1.8`,
        label: 'Pratinjau Jumlah Riemann',
        chapterTool: 4,
        a: 0,
        b: intB,
        n: intN,
        xDomain: [-1.5, 5.5],
        yDomain: [-1, 4.2],
      });
    }
  };

  const activeFormulaLatex =
    mode === 'derivative'
      ? `f(x) = ${derivA.toFixed(1)}\\sin(${derivB.toFixed(1)}x) + 0.15x^2`
      : mode === 'limit'
      ? `f(x) = \\frac{${limitA.toFixed(1)}\\sin(x - ${limitC.toFixed(1)})}{x - ${limitC.toFixed(1)}} + 0.8`
      : `f(x) = ${intA.toFixed(1)}\\cos(0.7x) + 1.8`;

  const tangentColorClass =
    derivativeData.slope > 0.18
      ? 'stroke-[#059669] dark:stroke-[#34D399]'
      : derivativeData.slope < -0.18
      ? 'stroke-[#E05A47] dark:stroke-[#F06A57]'
      : 'stroke-[#D97706] dark:stroke-[#FBBF24]';

  return (
    <div className="relative overflow-hidden">
      {/* Pure Architectural Grid Canvas — Zero Raster Images */}
      <div className="relative lab-grid-surface border-b border-[#E5E7EB] dark:border-[#1E2430]">
        {/* Hero Split Layout */}
        <section className="relative max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT SIDE */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-mono tracking-wide text-[#52525B] dark:text-[#94A3B8]">
                Laboratorium Animasi Kalkulus 60fps · Bab 1–4 · Hal. 55–274
              </p>

              <h1 className="font-sans font-bold text-[#111827] dark:text-[#F8FAFC] text-[clamp(2.15rem,3.7vw,3.35rem)] leading-[1.1] tracking-tight">
                Pahami Konsep Kalkulus Melalui{' '}
                <span className="text-[#E05A47] dark:text-[#F06A57]">
                  Simulasi Langsung.
                </span>
              </h1>

              <p className="text-[15.5px] sm:text-base leading-[1.74] text-[#4B5563] dark:text-[#94A3B8] max-w-[52ch]">
                Amati animasi pendekatan limit, transformasi garis sekan menjadi
                garis singgung, partikel gradien kurva, hingga konvergensi luas
                integral Riemann secara real-time. Tulis fungsi kustom Anda dan
                geser langsung di atas kanvas grafik.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onStartSimulation}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E05A47] hover:bg-[#C94836] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  <span>Buka Ruang Simulasi</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenCustomFormula()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#D4D4D8] dark:border-[#262E3D] bg-white dark:bg-[#11151E] hover:border-[#111827] dark:hover:border-[#F8FAFC] text-[#111827] dark:text-[#F8FAFC] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Rumus Kustom
                </button>
              </div>

              {/* Clean inline strip of key calculus notations */}
              <div className="pt-6 border-t border-[#E5E7EB] dark:border-[#1E2430] grid grid-cols-3 gap-4 sm:gap-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode('limit');
                    phaseRef.current = 0;
                  }}
                  className={`text-left group cursor-pointer transition-opacity ${
                    mode === 'limit' ? 'opacity-100' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[#111827] dark:text-[#F8FAFC]">
                    <span className="text-base sm:text-lg">
                      <MathFormula latex="\lim_{x\to c}" />
                    </span>
                    {mode === 'limit' && (
                      <span className="text-[11px] font-mono text-[#E05A47] dark:text-[#F06A57]">
                        aktif
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] group-hover:text-[#E05A47] transition-colors">
                    Limit &amp; Kontinuitas
                  </p>
                  <p className="text-[11.5px] text-[#6B7280] dark:text-[#94A3B8] font-mono tabular-nums">
                    Bab 1 · hal. 55
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('derivative');
                    phaseRef.current = 0;
                  }}
                  className={`text-left group cursor-pointer transition-opacity ${
                    mode === 'derivative'
                      ? 'opacity-100'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[#111827] dark:text-[#F8FAFC]">
                    <span className="text-base sm:text-lg">
                      <MathFormula latex="\frac{dy}{dx}" />
                    </span>
                    {mode === 'derivative' && (
                      <span className="text-[11px] font-mono text-[#E05A47] dark:text-[#F06A57]">
                        aktif
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] group-hover:text-[#E05A47] transition-colors">
                    Turunan &amp; Kurva
                  </p>
                  <p className="text-[11.5px] text-[#6B7280] dark:text-[#94A3B8] font-mono tabular-nums">
                    Bab 2–3 · hal. 93
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('integral');
                    phaseRef.current = 0;
                  }}
                  className={`text-left group cursor-pointer transition-opacity ${
                    mode === 'integral'
                      ? 'opacity-100'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[#111827] dark:text-[#F8FAFC]">
                    <span className="text-base sm:text-lg">
                      <MathFormula latex="\int_a^b" />
                    </span>
                    {mode === 'integral' && (
                      <span className="text-[11px] font-mono text-[#E05A47] dark:text-[#F06A57]">
                        aktif
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] group-hover:text-[#E05A47] transition-colors">
                    Integral Tentu
                  </p>
                  <p className="text-[11.5px] text-[#6B7280] dark:text-[#94A3B8] font-mono tabular-nums">
                    Bab 4 · hal. 215
                  </p>
                </button>
              </div>
            </div>

            {/* RIGHT SIDE: Razor-Sharp Solid Floating "Pratinjau Langsung" Module */}
            <div className="lg:col-span-6">
              <div className="bg-white dark:bg-[#11151E] border border-[#E5E7EB] dark:border-[#1E2430] rounded-2xl shadow-[0_14px_40px_rgba(15,23,42,0.06)] dark:shadow-[0_14px_40px_rgba(0,0,0,0.45)] p-5 sm:p-6 space-y-4">
                {/* Instrument Top Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-sans text-sm sm:text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
                      Pratinjau Langsung:{' '}
                      {mode === 'derivative'
                        ? 'Garis Singgung Turunan'
                        : mode === 'limit'
                        ? 'Pendekatan Limit Kiri & Kanan'
                        : 'Aproksimasi Jumlah Riemann'}
                    </h2>
                    <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                      Putar animasi 60fps atau geser parameter untuk mengamati
                      perubahan kurva secara instan.
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      title={isPlaying ? 'Jeda animasi' : 'Putar animasi'}
                      aria-label={isPlaying ? 'Jeda animasi' : 'Putar animasi'}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isPlaying
                          ? 'bg-[#E05A47] text-white hover:bg-[#C94836]'
                          : 'border border-[#E5E7EB] dark:border-[#1E2430] bg-[#FAFAF9] dark:bg-[#0B0D12] text-[#111827] dark:text-[#F8FAFC] hover:border-[#E05A47]'
                      }`}
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Jeda</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span className="hidden sm:inline">Putar</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      title="Reset parameter pratinjau"
                      aria-label="Reset parameter pratinjau"
                      className="p-2 rounded-lg border border-[#E5E7EB] dark:border-[#1E2430] bg-[#FAFAF9] dark:bg-[#0B0D12] text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Clean Formula + Live Computed Readout Banner */}
                <div className="px-4 py-2.5 rounded-xl bg-[#FAFAF9] dark:bg-[#0B0D12] border border-[#E5E7EB] dark:border-[#1E2430] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm text-[#111827] dark:text-[#F8FAFC] overflow-x-auto">
                    <MathFormula latex={activeFormulaLatex} />
                  </div>
                  <div className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-[#059669] dark:text-[#34D399] whitespace-nowrap">
                    {mode === 'derivative' && `Kemiringan m = ${derivativeData.slope.toFixed(2)}`}
                    {mode === 'limit' && `Limit L = ${limitData.exactLimit.toFixed(2)}`}
                    {mode === 'integral' && `Luas ≈ ${integralData.riemannSum.toFixed(2)}`}
                  </div>
                </div>

                {/* Interactive Animated Curve Plot with Direct Labels */}
                <div className="rounded-xl border border-[#E5E7EB] dark:border-[#1E2430] bg-[#FAFAF9] dark:bg-[#0B0D12] overflow-hidden">
                  <svg
                    viewBox={`0 0 ${PLOT_W} ${PLOT_H}`}
                    className="w-full h-[235px] sm:h-[255px] block select-none"
                    role="img"
                    aria-label="Grafik pratinjau kalkulus langsung"
                  >
                    <defs>
                      <clipPath id="heroPreviewClip">
                        <rect
                          x={mapper.pad}
                          y={mapper.pad}
                          width={mapper.plotW}
                          height={mapper.plotH}
                        />
                      </clipPath>
                      <linearGradient id="heroCurveWash" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#E05A47" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="#E05A47" stopOpacity="0.01" />
                      </linearGradient>
                      <linearGradient id="heroRiemannGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#059669" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#059669" stopOpacity="0.06" />
                      </linearGradient>
                      <filter id="heroSoftGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="2.5" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {xTicks.map((t) => {
                      const sx = mapper.toSvgX(t);
                      return (
                        <g key={`gx-${t}`}>
                          <line
                            x1={sx}
                            y1={mapper.pad}
                            x2={sx}
                            y2={PLOT_H - mapper.pad}
                            className="stroke-[#ECECE9] dark:stroke-[#181E2A]"
                            strokeWidth={1}
                          />
                          <text
                            x={sx}
                            y={PLOT_H - 9}
                            textAnchor="middle"
                            className="fill-[#64748B] dark:fill-[#94A3B8] text-[10px] font-mono tabular-nums"
                          >
                            {Number.isInteger(t) ? t : t.toFixed(1)}
                          </text>
                        </g>
                      );
                    })}
                    {yTicks.map((t) => {
                      const sy = mapper.toSvgY(t);
                      return (
                        <g key={`gy-${t}`}>
                          <line
                            x1={mapper.pad}
                            y1={sy}
                            x2={PLOT_W - mapper.pad}
                            y2={sy}
                            className="stroke-[#ECECE9] dark:stroke-[#181E2A]"
                            strokeWidth={1}
                          />
                          <text
                            x={mapper.pad - 6}
                            y={sy + 3}
                            textAnchor="end"
                            className="fill-[#64748B] dark:fill-[#94A3B8] text-[10px] font-mono tabular-nums"
                          >
                            {Number.isInteger(t) ? t : t.toFixed(1)}
                          </text>
                        </g>
                      );
                    })}

                    {bounds.yMin <= 0 && bounds.yMax >= 0 && (
                      <>
                        <line
                          x1={mapper.pad}
                          y1={mapper.toSvgY(0)}
                          x2={PLOT_W - mapper.pad}
                          y2={mapper.toSvgY(0)}
                          className="stroke-[#94A3B8] dark:stroke-[#475569]"
                          strokeWidth={1.35}
                        />
                        <text
                          x={PLOT_W - mapper.pad + 7}
                          y={mapper.toSvgY(0) + 3.5}
                          className="fill-[#64748B] dark:fill-[#94A3B8] text-[10.5px] font-sans font-semibold"
                        >
                          x
                        </text>
                      </>
                    )}
                    {bounds.xMin <= 0 && bounds.xMax >= 0 && (
                      <>
                        <line
                          x1={mapper.toSvgX(0)}
                          y1={mapper.pad}
                          x2={mapper.toSvgX(0)}
                          y2={PLOT_H - mapper.pad}
                          className="stroke-[#94A3B8] dark:stroke-[#475569]"
                          strokeWidth={1.35}
                        />
                        <text
                          x={mapper.toSvgX(0)}
                          y={mapper.pad - 8}
                          textAnchor="middle"
                          className="fill-[#64748B] dark:fill-[#94A3B8] text-[10.5px] font-sans font-semibold"
                        >
                          y
                        </text>
                      </>
                    )}

                    <g clipPath="url(#heroPreviewClip)">
                      {/* Soft gradient area wash under curve (when not in integral bar mode) */}
                      {mode !== 'integral' &&
                        curvePaths.map((d, idx) => {
                          const startMatch = d.match(/^M\s*([-\d.]+)/);
                          const endMatch = d.match(/([-\d.]+)\s+[-\d.]+$/);
                          if (!startMatch || !endMatch) return null;
                          const y0 = mapper.toSvgY(0);
                          return (
                            <path
                              key={`wash-${idx}`}
                              d={`${d} L ${endMatch[1]} ${y0} L ${startMatch[1]} ${y0} Z`}
                              fill="url(#heroCurveWash)"
                            />
                          );
                        })}

                      {mode === 'integral' &&
                        integralData.rects.map((r, i) => {
                          const sx = mapper.toSvgX(r.x);
                          const ex = mapper.toSvgX(r.x + r.w);
                          const sy0 = mapper.toSvgY(0);
                          const syH = mapper.toSvgY(r.h);
                          const top = Math.min(sy0, syH);
                          return (
                            <g key={i}>
                              <rect
                                x={sx}
                                y={top}
                                width={Math.max(1, ex - sx)}
                                height={Math.abs(sy0 - syH)}
                                fill="url(#heroRiemannGrad)"
                                className="stroke-[#059669]/65 dark:stroke-[#34D399]/65"
                                strokeWidth={intN > 26 ? 0.6 : 1}
                              />
                              <line
                                x1={sx}
                                y1={syH}
                                x2={ex}
                                y2={syH}
                                className="stroke-[#059669] dark:stroke-[#34D399]"
                                strokeWidth={1.8}
                              />
                            </g>
                          );
                        })}

                      {curvePaths.map((d, idx) => (
                        <path
                          key={idx}
                          d={d}
                          fill="none"
                          filter="url(#heroSoftGlow)"
                          className="stroke-[#E05A47] dark:stroke-[#F06A57]"
                          strokeWidth={2.7}
                          strokeLinecap="round"
                        />
                      ))}

                      {mode === 'derivative' && (
                        <>
                          <line
                            x1={mapper.toSvgX(derivativeData.tx1)}
                            y1={mapper.toSvgY(derivativeData.ty1)}
                            x2={mapper.toSvgX(derivativeData.tx2)}
                            y2={mapper.toSvgY(derivativeData.ty2)}
                            filter="url(#heroSoftGlow)"
                            className={tangentColorClass}
                            strokeWidth={2.4}
                          />
                          <circle
                            cx={mapper.toSvgX(derivX0)}
                            cy={mapper.toSvgY(derivativeData.y0)}
                            r={12}
                            className="fill-[#059669]/18 dark:fill-[#34D399]/20"
                          />
                          <circle
                            cx={mapper.toSvgX(derivX0)}
                            cy={mapper.toSvgY(derivativeData.y0)}
                            r={6}
                            className="fill-[#059669] dark:fill-[#34D399] stroke-white dark:stroke-[#0B0D12]"
                            strokeWidth={2.2}
                          />
                          <text
                            x={mapper.toSvgX(derivX0)}
                            y={Math.max(mapper.pad + 14, mapper.toSvgY(derivativeData.y0) - 14)}
                            textAnchor="middle"
                            className="fill-[#059669] dark:fill-[#34D399] text-[10.5px] font-sans font-semibold"
                          >
                            {derivativeData.slope > 0.18
                              ? 'Naik'
                              : derivativeData.slope < -0.18
                              ? 'Turun'
                              : 'Datar'}
                          </text>
                        </>
                      )}

                      {mode === 'limit' && (
                        <>
                          <line
                            x1={mapper.toSvgX(limitData.leftX)}
                            y1={mapper.toSvgY(limitData.leftY)}
                            x2={mapper.toSvgX(limitData.leftX)}
                            y2={mapper.toSvgY(0)}
                            className="stroke-[#0284C7]/65 dark:stroke-[#22D3EE]/65"
                            strokeWidth={1.3}
                            strokeDasharray="3 3"
                          />
                          <line
                            x1={mapper.toSvgX(limitData.rightX)}
                            y1={mapper.toSvgY(limitData.rightY)}
                            x2={mapper.toSvgX(limitData.rightX)}
                            y2={mapper.toSvgY(0)}
                            className="stroke-[#E05A47]/65 dark:stroke-[#F06A57]/65"
                            strokeWidth={1.3}
                            strokeDasharray="3 3"
                          />
                          <line
                            x1={mapper.toSvgX(limitC)}
                            y1={mapper.pad}
                            x2={mapper.toSvgX(limitC)}
                            y2={PLOT_H - mapper.pad}
                            className="stroke-[#94A3B8] dark:stroke-[#475569]"
                            strokeWidth={1}
                            strokeDasharray="4 4"
                          />
                          {limitDelta < 0.28 && (
                            <circle
                              cx={mapper.toSvgX(limitC)}
                              cy={mapper.toSvgY(limitData.exactLimit)}
                              r={14}
                              className="fill-[#059669]/20 dark:fill-[#34D399]/22"
                            />
                          )}
                          <circle
                            cx={mapper.toSvgX(limitData.leftX)}
                            cy={mapper.toSvgY(limitData.leftY)}
                            r={5.5}
                            filter="url(#heroSoftGlow)"
                            className="fill-[#0284C7] dark:fill-[#22D3EE] stroke-white dark:stroke-[#0B0D12]"
                            strokeWidth={1.8}
                          />
                          <circle
                            cx={mapper.toSvgX(limitData.rightX)}
                            cy={mapper.toSvgY(limitData.rightY)}
                            r={5.5}
                            filter="url(#heroSoftGlow)"
                            className="fill-[#E05A47] dark:fill-[#F06A57] stroke-white dark:stroke-[#0B0D12]"
                            strokeWidth={1.8}
                          />
                          <circle
                            cx={mapper.toSvgX(limitC)}
                            cy={mapper.toSvgY(limitData.exactLimit)}
                            r={5.8}
                            className="fill-[#FAFAF9] dark:fill-[#0B0D12] stroke-[#059669] dark:stroke-[#34D399]"
                            strokeWidth={2.4}
                          />
                          <text
                            x={mapper.toSvgX(limitC)}
                            y={Math.max(mapper.pad + 14, mapper.toSvgY(limitData.exactLimit) - 13)}
                            textAnchor="middle"
                            className="fill-[#059669] dark:fill-[#34D399] text-[10.5px] font-sans font-semibold"
                          >
                            Limit L = {limitData.exactLimit.toFixed(1)}
                          </text>
                        </>
                      )}
                    </g>
                  </svg>
                </div>

                {/* Simple 1-Line Live Explanation */}
                <p className="text-xs text-[#4B5563] dark:text-[#94A3B8] leading-relaxed">
                  {mode === 'derivative'
                    ? `Garis hijau menunjukkan arah kurva di x₀ = ${derivX0.toFixed(
                        2
                      )}: saat ini kurva sedang ${
                        derivativeData.slope > 0.18
                          ? 'naik'
                          : derivativeData.slope < -0.18
                          ? 'turun'
                          : 'datar'
                      }.`
                    : mode === 'limit'
                    ? `Titik biru (kiri) dan merah (kanan) sama-sama mendekati tinggi L = ${limitData.exactLimit.toFixed(
                        2
                      )} di x = ${limitC.toFixed(1)}.`
                    : `${intN} kotak hijau menaksir luas di bawah kurva dari 0 sampai ${intB.toFixed(
                        1
                      )} (makin banyak kotak, makin akurat).`}
                </p>

                {/* Clean Horizontal Parameter Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  {mode === 'derivative' && (
                    <>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <label
                            htmlFor="hero-deriv-x0"
                            className="font-medium text-[#374151] dark:text-[#CBD5E1]"
                          >
                            Titik singgung x₀
                          </label>
                          <span className="font-mono tabular-nums font-semibold text-[#111827] dark:text-[#F8FAFC]">
                            {derivX0.toFixed(2)}
                          </span>
                        </div>
                        <input
                          id="hero-deriv-x0"
                          type="range"
                          min={-3.5}
                          max={3.5}
                          step={0.05}
                          value={derivX0}
                          onChange={(e) => {
                            setIsPlaying(false);
                            setDerivX0(parseFloat(e.target.value));
                          }}
                          className="w-full workbench-slider"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <label
                            htmlFor="hero-deriv-a"
                            className="font-medium text-[#374151] dark:text-[#CBD5E1]"
                          >
                            Amplitudo (a)
                          </label>
                          <span className="font-mono tabular-nums font-semibold text-[#E05A47] dark:text-[#F06A57]">
                            {derivA.toFixed(1)}
                          </span>
                        </div>
                        <input
                          id="hero-deriv-a"
                          type="range"
                          min={0.4}
                          max={2.4}
                          step={0.1}
                          value={derivA}
                          onChange={(e) => setDerivA(parseFloat(e.target.value))}
                          className="w-full workbench-slider"
                        />
                      </div>
                    </>
                  )}

                  {mode === 'limit' && (
                    <>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <label
                            htmlFor="hero-limit-c"
                            className="font-medium text-[#374151] dark:text-[#CBD5E1]"
                          >
                            Titik target (c)
                          </label>
                          <span className="font-mono tabular-nums font-semibold text-[#111827] dark:text-[#F8FAFC]">
                            {limitC.toFixed(1)}
                          </span>
                        </div>
                        <input
                          id="hero-limit-c"
                          type="range"
                          min={-2.0}
                          max={3.0}
                          step={0.1}
                          value={limitC}
                          onChange={(e) => setLimitC(parseFloat(e.target.value))}
                          className="w-full workbench-slider"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <label
                            htmlFor="hero-limit-delta"
                            className="font-medium text-[#374151] dark:text-[#CBD5E1]"
                          >
                            Jarak pendekatan (δ)
                          </label>
                          <span className="font-mono tabular-nums font-semibold text-[#E05A47] dark:text-[#F06A57]">
                            {limitDelta.toFixed(2)}
                          </span>
                        </div>
                        <input
                          id="hero-limit-delta"
                          type="range"
                          min={0.05}
                          max={2.0}
                          step={0.05}
                          value={limitDelta}
                          onChange={(e) => {
                            setIsPlaying(false);
                            setLimitDelta(parseFloat(e.target.value));
                          }}
                          className="w-full workbench-slider"
                        />
                      </div>
                    </>
                  )}

                  {mode === 'integral' && (
                    <>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <label
                            htmlFor="hero-int-n"
                            className="font-medium text-[#374151] dark:text-[#CBD5E1]"
                          >
                            Jumlah partisi (n)
                          </label>
                          <span className="font-mono tabular-nums font-semibold text-[#111827] dark:text-[#F8FAFC]">
                            {intN}
                          </span>
                        </div>
                        <input
                          id="hero-int-n"
                          type="range"
                          min={2}
                          max={40}
                          step={1}
                          value={intN}
                          onChange={(e) => {
                            setIsPlaying(false);
                            setIntN(parseInt(e.target.value, 10));
                          }}
                          className="w-full workbench-slider"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <label
                            htmlFor="hero-int-b"
                            className="font-medium text-[#374151] dark:text-[#CBD5E1]"
                          >
                            Batas atas (b)
                          </label>
                          <span className="font-mono tabular-nums font-semibold text-[#E05A47] dark:text-[#F06A57]">
                            {intB.toFixed(1)}
                          </span>
                        </div>
                        <input
                          id="hero-int-b"
                          type="range"
                          min={0.8}
                          max={4.8}
                          step={0.1}
                          value={intB}
                          onChange={(e) => setIntB(parseFloat(e.target.value))}
                          className="w-full workbench-slider"
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Footer Mode Switcher & Direct Launch */}
                <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1E2430] flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center p-0.5 rounded-lg bg-[#FAFAF9] dark:bg-[#0B0D12] border border-[#E5E7EB] dark:border-[#1E2430]">
                    {(
                      [
                        { id: 'limit', label: 'Limit' },
                        { id: 'derivative', label: 'Turunan' },
                        { id: 'integral', label: 'Integral' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setMode(tab.id);
                          phaseRef.current = 0;
                        }}
                        className={`px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer ${
                          mode === tab.id
                            ? 'bg-white dark:bg-[#1E2430] text-[#111827] dark:text-[#F8FAFC] shadow-2xs'
                            : 'text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleLaunchActivePreview}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#E05A47] dark:text-[#F06A57] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    <span>Eksplorasi penuh</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Editorial 4-Chapter Curriculum Directory Strip */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E5E7EB] dark:border-[#1E2430]">
          <div>
            <p className="text-xs font-mono text-[#6B7280] dark:text-[#94A3B8]">
              Kurikulum Lengkap · 38 Subbab
            </p>
            <h2 className="mt-1.5 font-sans text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
              Empat Bab Inti Kalkulus
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenSyllabus}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E05A47] dark:text-[#F06A57] hover:underline whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            <span>Lihat semua 38 subbab</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:gap-x-8 md:gap-y-10 pt-8">
          {CURRICULUM.map((chapter) => {
            const doneCount = chapter.sections.filter((s) =>
              completedIds.has(s.id)
            ).length;
            const firstSec = chapter.sections[0];
            const lastSec = chapter.sections[chapter.sections.length - 1];
            return (
              <div
                key={chapter.id}
                className="pt-6 md:pt-0 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between text-xs font-mono text-[#6B7280] dark:text-[#94A3B8] tabular-nums">
                    <span>Bab 0{chapter.number}</span>
                    <span>
                      hal. {chapter.startPage}–{lastSec.page}
                    </span>
                  </div>

                  <h3 className="font-sans text-lg font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC] leading-snug">
                    {chapter.titleEn}
                  </h3>
                  <p className="text-xs font-semibold text-[#059669] dark:text-[#34D399]">
                    {chapter.titleId}
                  </p>
                  <p className="text-sm leading-relaxed text-[#4B5563] dark:text-[#94A3B8]">
                    <RichMathText text={chapter.summary} />
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#1E2430] flex items-center justify-between">
                  <span className="text-xs font-mono tabular-nums text-[#6B7280] dark:text-[#94A3B8]">
                    {doneCount}/{chapter.sections.length} selesai
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenChapterSection(firstSec.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] hover:text-[#E05A47] dark:hover:text-[#F06A57] transition-colors cursor-pointer"
                  >
                    <span>Mulai Bab {chapter.number}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
