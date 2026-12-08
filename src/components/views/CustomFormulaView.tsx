import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { GraphPresetSpec } from '../../types/curriculum';
import {
  analyzeLimit,
  compileMathExpression,
  computeIntegralValue,
  formatMathVal,
} from '../../lib/mathEngine';
import { DesmosGrapher } from '../studio/DesmosGrapher';
import { MathFormula } from '../MathFormula';

interface CustomFormulaViewProps {
  initialPreset?: GraphPresetSpec;
  onJumpToChapter: (sectionId: string, preset: GraphPresetSpec) => void;
}

const FORMULA_CHIPS: Array<{
  label: string;
  expr: string;
  chapterTool: 1 | 2 | 3 | 4;
  preset: GraphPresetSpec;
  note: string;
}> = [
  {
    label: 'x^2',
    expr: 'x^2',
    chapterTool: 2,
    preset: { expr: 'x^2', chapterTool: 2, x0: 1.5, xDomain: [-5, 5], yDomain: [-2, 8] },
    note: 'Parabola dasar & garis singgung',
  },
  {
    label: 'sin(x)',
    expr: 'sin(x)',
    chapterTool: 2,
    preset: { expr: 'sin(x)', chapterTool: 2, x0: 0.8, xDomain: [-6.5, 6.5], yDomain: [-2.5, 2.5] },
    note: 'Gelombang sinus & turunan cos(x)',
  },
  {
    label: 'cos(x)',
    expr: 'cos(x)',
    chapterTool: 4,
    preset: { expr: 'cos(x)', chapterTool: 4, a: 0, b: 1.57, n: 12, xDomain: [-4, 5], yDomain: [-2, 2.5] },
    note: 'Gelombang kosinus & integral luas',
  },
  {
    label: 'exp(-x)',
    expr: 'exp(-x)',
    chapterTool: 2,
    preset: { expr: 'exp(-x)', chapterTool: 2, x0: 0.5, xDomain: [-3, 6], yDomain: [-1, 5] },
    note: 'Peluruhan eksponensial',
  },
  {
    label: 'sqrt(x)',
    expr: 'sqrt(x)',
    chapterTool: 4,
    preset: { expr: 'sqrt(x)', chapterTool: 4, a: 0, b: 4, n: 10, xDomain: [-1, 6], yDomain: [-1, 3.5] },
    note: 'Fungsi akar kuadrat pada x ≥ 0',
  },
  {
    label: '1/x',
    expr: '1/x',
    chapterTool: 1,
    preset: { expr: '1/x', chapterTool: 1, c: 0, delta: 0.4, xDomain: [-5, 5], yDomain: [-5, 5] },
    note: 'Asimtot vertikal di x = 0',
  },
  {
    label: 'sin(x)/x',
    expr: 'sin(x)/x',
    chapterTool: 1,
    preset: { expr: 'sin(x)/x', chapterTool: 1, c: 0, delta: 0.35, xDomain: [-8, 8], yDomain: [-1, 2] },
    note: 'Limit trigonometri fundamental',
  },
  {
    label: 'x^3 - 3*x',
    expr: 'x^3 - 3*x',
    chapterTool: 3,
    preset: { expr: 'x^3 - 3*x', chapterTool: 3, xDomain: [-4, 4], yDomain: [-4, 4], newtonMode: true, newtonX0: 2.2 },
    note: 'Titik kritis, belok, & Metode Newton',
  },
];

const DEFAULT_CUSTOM_PRESET: GraphPresetSpec = {
  expr: 'sin(x) + 0.2*x^2',
  label: 'Eksplorasi Rumus Kustom',
  chapterTool: 2,
  x0: 1.0,
  c: 0,
  delta: 0.4,
  a: 0,
  b: 3,
  n: 12,
  xDomain: [-6, 6],
  yDomain: [-4, 5],
};

export const CustomFormulaView: React.FC<CustomFormulaViewProps> = ({
  initialPreset,
  onJumpToChapter,
}) => {
  const [preset, setPreset] = useState<GraphPresetSpec>(
    initialPreset ?? DEFAULT_CUSTOM_PRESET
  );
  const [presetVersion, setPresetVersion] = useState(0);
  const [autoPlaySignal, setAutoPlaySignal] = useState(0);
  const [liveExpr, setLiveExpr] = useState(
    (initialPreset ?? DEFAULT_CUSTOM_PRESET).expr
  );
  const [activeTool, setActiveTool] = useState<1 | 2 | 3 | 4>(
    (initialPreset ?? DEFAULT_CUSTOM_PRESET).chapterTool ?? 2
  );
  const [evalPoint, setEvalPoint] = useState(1);

  const applyChip = (spec: GraphPresetSpec) => {
    setPreset(spec);
    setLiveExpr(spec.expr);
    if (spec.chapterTool) setActiveTool(spec.chapterTool);
    setPresetVersion((v) => v + 1);
    setAutoPlaySignal((s) => s + 1);
  };

  const handleResetAll = () => {
    applyChip(DEFAULT_CUSTOM_PRESET);
    setEvalPoint(1);
  };

  const compiled = useMemo(() => compileMathExpression(liveExpr), [liveExpr]);

  const quickSummary = useMemo(() => {
    if (compiled.error) return null;
    const fx = compiled.evalF(evalPoint);
    const fpx = compiled.evalDf(evalPoint);
    const lim = analyzeLimit(compiled, evalPoint, 0.2);
    const area02 = computeIntegralValue(compiled.evalF, 0, 2, 100, 'exact');
    const limitLabel =
      typeof lim.twoSided === 'number'
        ? formatMathVal(lim.twoSided)
        : lim.twoSided === 'inf'
        ? '+∞'
        : lim.twoSided === '-inf'
        ? '−∞'
        : 'Tidak ada';
    return {
      fx,
      fpx,
      derivativeLatex: compiled.dfLatex,
      limitLabel,
      area02,
    };
  }, [compiled, evalPoint]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E5E7EB] dark:border-[#1E2430]">
        <div>
          <p className="text-xs font-mono text-[#6B7280] dark:text-[#94A3B8]">
            Laboratorium Fungsi Bebas 60fps · Parser mathjs &amp; KaTeX
          </p>
          <h1 className="mt-1 font-sans text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
            Rumus Kustom &amp; Eksplorasi Grafik
          </h1>
        </div>
        <button
          type="button"
          onClick={handleResetAll}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#1E2430] bg-white dark:bg-[#11151E] text-xs font-medium text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] transition-colors self-start md:self-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset kanvas</span>
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Control & Formula Chip Rail */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-[#11151E] border border-[#E5E7EB] dark:border-[#1E2430] rounded-xl p-5 space-y-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:shadow-none">
            <div>
              <h2 className="text-sm font-semibold text-[#111827] dark:text-[#F8FAFC]">
                Contoh Fungsi Cepat
              </h2>
              <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                Klik salah satu rumus di bawah atau ketik fungsi manual di panel grafik.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {FORMULA_CHIPS.map((chip) => {
                const isSelected =
                  liveExpr.replace(/\s+/g, '') === chip.expr.replace(/\s+/g, '');
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => applyChip(chip.preset)}
                    className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#E05A47] bg-[#E05A47]/10 text-[#111827] dark:text-[#F8FAFC]'
                        : 'border-[#E5E7EB] dark:border-[#1E2430] bg-[#FAFAF9] dark:bg-[#0B0D12] hover:border-[#E05A47]/60 text-[#111827] dark:text-[#F8FAFC]'
                    }`}
                  >
                    <p className="font-mono text-xs font-semibold text-[#E05A47] dark:text-[#F06A57]">
                      {chip.label}
                    </p>
                    <p className="text-[11px] text-[#52525B] dark:text-[#A1A1AA] mt-0.5 line-clamp-1">
                      {chip.note}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-[#11151E] border border-[#E5E7EB] dark:border-[#1E2430] rounded-xl p-5 space-y-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:shadow-none">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#111827] dark:text-[#F8FAFC]">
                Ringkasan Kalkulus Seketika
              </h2>
              <span className="text-[11px] font-mono text-[#6B7280] dark:text-[#94A3B8] tabular-nums">
                x = {evalPoint.toFixed(2)}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="custom-eval-x" className="text-[#4B5563] dark:text-[#94A3B8]">
                  Geser titik evaluasi x
                </label>
                <span className="font-mono tabular-nums font-medium text-[#111827] dark:text-[#F8FAFC]">
                  {evalPoint.toFixed(2)}
                </span>
              </div>
              <input
                id="custom-eval-x"
                type="range"
                min={-4}
                max={4}
                step={0.1}
                value={evalPoint}
                onChange={(e) => setEvalPoint(parseFloat(e.target.value))}
                className="w-full workbench-slider"
              />
            </div>

            {quickSummary ? (
              <div className="space-y-3 pt-2 border-t border-[#E5E7EB] dark:border-[#1E2430] text-xs">
                {quickSummary.derivativeLatex && (
                  <div className="p-2.5 rounded-lg bg-[#FAFAF9] dark:bg-[#0B0D12] border border-[#E5E7EB] dark:border-[#1E2430] overflow-x-auto">
                    <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8] mb-1">
                      Turunan simbolik f&apos;(x)
                    </p>
                    <MathFormula latex={`f'(x) = ${quickSummary.derivativeLatex}`} />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-lg bg-[#FAFAF9] dark:bg-[#0B0D12] border border-[#E5E7EB] dark:border-[#1E2430]">
                    <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
                      Nilai f({evalPoint.toFixed(1)})
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
                      {formatMathVal(quickSummary.fx)}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#FAFAF9] dark:bg-[#0B0D12] border border-[#E5E7EB] dark:border-[#1E2430]">
                    <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
                      Turunan f&apos;({evalPoint.toFixed(1)})
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#059669] dark:text-[#34D399]">
                      {formatMathVal(quickSummary.fpx)}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#FAFAF9] dark:bg-[#0B0D12] border border-[#E5E7EB] dark:border-[#1E2430]">
                    <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
                      Limit x → {evalPoint.toFixed(1)}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#E05A47] dark:text-[#F06A57]">
                      {quickSummary.limitLabel}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#FAFAF9] dark:bg-[#0B0D12] border border-[#E5E7EB] dark:border-[#1E2430]">
                    <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
                      ∫₀² f(x) dx
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
                      {formatMathVal(quickSummary.area02)}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#E05A47] dark:text-[#F06A57]">
                Format rumus belum valid. Contoh penulisan:{' '}
                <code className="font-mono">sin(x)/x</code> atau{' '}
                <code className="font-mono">x^3 - 3*x</code>.
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                const targetSec =
                  activeTool === 1
                    ? '1.1'
                    : activeTool === 2
                    ? '2.2'
                    : activeTool === 3
                    ? '3.2'
                    : '4.2';
                onJumpToChapter(targetSec, {
                  ...preset,
                  expr: liveExpr,
                  chapterTool: activeTool,
                });
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2D3340] hover:border-[#E05A47] dark:hover:border-[#F06A57] text-xs font-medium text-[#18181B] dark:text-[#F3F4F6] hover:text-[#E05A47] dark:hover:text-[#F06A57] transition-colors cursor-pointer"
            >
              <span>Bawa rumus ini ke Ruang Simulasi</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>

        {/* Right Full Interactive Grapher Stage */}
        <div className="lg:col-span-8 bg-[#FAFAF9] dark:bg-[#0B0D12] border border-[#E5E7EB] dark:border-[#1E2430] rounded-xl overflow-hidden shadow-[0_6px_28px_rgba(15,23,42,0.06)] dark:shadow-[0_6px_28px_rgba(0,0,0,0.45)] h-[680px] sm:h-[720px] flex flex-col">
          <DesmosGrapher
            activePreset={preset}
            presetVersion={presetVersion}
            defaultChapterTool={activeTool}
            autoPlaySignal={autoPlaySignal}
            onExprChange={setLiveExpr}
            onToolChange={setActiveTool}
          />
        </div>
      </div>
    </div>
  );
};
