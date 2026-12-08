import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  LineChart,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  ChapterMeta,
  GraphPresetSpec,
  LessonSection,
  WorkedExample,
} from '../types/curriculum';
import { MathFormula, RichMathText } from './MathFormula';

interface LessonViewProps {
  chapter: ChapterMeta;
  section: LessonSection;
  isCompleted: boolean;
  onToggleComplete: (sectionId: string) => void;
  prevSection: LessonSection | null;
  nextSection: LessonSection | null;
  onNavigate: (sectionId: string) => void;
  onLoadGraphPreset: (preset: GraphPresetSpec, autoPlay?: boolean) => void;
  onOpenPracticeTab: () => void;
}

function buildStepGraphPreset(
  example: WorkedExample,
  fallback: GraphPresetSpec,
  stepIdx: number,
  totalSteps: number
): GraphPresetSpec {
  const base = example.graphTest ?? fallback;
  const ratio = totalSteps > 1 ? stepIdx / (totalSteps - 1) : 1;

  if (base.chapterTool === 1) {
    const startDelta = Math.max(base.delta ?? 0.5, 0.95);
    const targetDelta = Number(
      Math.max(0.12, startDelta * (1 - 0.78 * ratio)).toFixed(2)
    );
    return {
      ...base,
      delta: targetDelta,
    };
  }

  if (base.chapterTool === 4) {
    const steppedN = Math.max(4, Math.round(4 + ratio * 24));
    return {
      ...base,
      n: steppedN,
    };
  }

  return { ...base };
}

export const LessonView: React.FC<LessonViewProps> = ({
  chapter,
  section,
  isCompleted,
  onToggleComplete,
  prevSection,
  nextSection,
  onNavigate,
  onLoadGraphPreset,
  onOpenPracticeTab,
}) => {
  const [openProofs, setOpenProofs] = useState<Record<number, boolean>>({});
  const [revealedSteps, setRevealedSteps] = useState<Record<number, number>>({
    0: 1,
  });
  const [activeStepKey, setActiveStepKey] = useState<string | null>('0-0');

  useEffect(() => {
    setOpenProofs({});
    setRevealedSteps({ 0: 1 });
    setActiveStepKey('0-0');
  }, [section.id]);

  const toggleProof = (idx: number) =>
    setOpenProofs((prev) => ({ ...prev, [idx]: !prev[idx] }));

  const handleActivateStep = (exIdx: number, ex: WorkedExample, stepIdx: number) => {
    setActiveStepKey(`${exIdx}-${stepIdx}`);
    const preset = buildStepGraphPreset(
      ex,
      section.defaultGraph,
      stepIdx,
      ex.steps.length
    );
    onLoadGraphPreset(preset, true);
  };

  const handleRevealNextStep = (exIdx: number, ex: WorkedExample) => {
    const currentCount = revealedSteps[exIdx] ?? 0;
    const nextCount = Math.min(ex.steps.length, currentCount + 1);
    setRevealedSteps((prev) => ({ ...prev, [exIdx]: nextCount }));
    if (nextCount > 0) {
      handleActivateStep(exIdx, ex, nextCount - 1);
    }
  };

  const handleRevealAllSteps = (exIdx: number, ex: WorkedExample) => {
    setRevealedSteps((prev) => ({ ...prev, [exIdx]: ex.steps.length }));
    if (ex.steps.length > 0) {
      handleActivateStep(exIdx, ex, ex.steps.length - 1);
    }
  };

  const handleResetExampleSteps = (exIdx: number) => {
    setRevealedSteps((prev) => ({ ...prev, [exIdx]: exIdx === 0 ? 1 : 0 }));
    if (activeStepKey?.startsWith(`${exIdx}-`)) {
      setActiveStepKey(exIdx === 0 ? '0-0' : null);
    }
  };

  const kindText =
    section.kind === 'chapter-review'
      ? 'Tinjauan Bab'
      : section.kind === 'review-preview'
      ? 'Tinjauan & Pratinjau'
      : `Subbab ${section.code}`;

  return (
    <article className="px-6 py-7 sm:px-8 sm:py-9 max-w-[64ch] mx-auto space-y-9">
      {/* 1. Crisp Architectural Lesson Header */}
      <header className="space-y-4 pb-6 border-b border-[#E5E7EB] dark:border-[#1E2430]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#71717A] dark:text-[#9CA3AF]">
          <span className="font-medium text-[#3F3F46] dark:text-[#D4D4D8]">
            Bab {chapter.number}: {chapter.titleEn} — {chapter.titleId}
          </span>
          <span aria-hidden="true">·</span>
          <span>{kindText}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">hal. {section.page}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {section.estimatedMinutes} menit
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="font-sans text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC] leading-snug">
            {section.code !== 'R&P' && (
              <span className="font-mono text-[#9CA3AF] dark:text-[#64748B] font-medium mr-2 tabular-nums">
                {section.code}
              </span>
            )}
            {section.titleEn}
          </h1>
          <div className="text-[15px] font-semibold text-[#E05A47] dark:text-[#F06A57]">
            {section.titleId}
          </div>
          <p className="text-[15px] text-[#4B5563] dark:text-[#94A3B8] leading-[1.72] pt-1">
            <RichMathText text={section.subtitle} />
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onToggleComplete(section.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border whitespace-nowrap ${
              isCompleted
                ? 'bg-[#059669] border-[#059669] text-white'
                : 'border-[#E5E7EB] dark:border-[#1E2430] bg-white dark:bg-[#11151E] text-[#111827] dark:text-[#F8FAFC] hover:border-[#059669] dark:hover:border-[#34D399]'
            }`}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Selesai Dipelajari</span>
              </>
            ) : (
              <>
                <Circle className="w-3.5 h-3.5 text-[#9CA3AF]" />
                <span>Tandai Selesai</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onLoadGraphPreset(section.defaultGraph, true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#E05A47]/10 text-[#E05A47] dark:text-[#F06A57] hover:bg-[#E05A47]/16 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Animasikan di Grafik</span>
          </button>

          <button
            type="button"
            onClick={onOpenPracticeTab}
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] cursor-pointer whitespace-nowrap"
          >
            Latihan Soal ({section.questions.length}) →
          </button>
        </div>
      </header>

      {/* 2. Intuisi & Gagasan Utama */}
      <section className="space-y-3.5" aria-labelledby="intuition-heading">
        <h2
          id="intuition-heading"
          className="font-sans text-lg sm:text-[19px] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]"
        >
          Intuisi &amp; Gagasan Utama
        </h2>
        <div className="space-y-3.5 text-[15px] leading-[1.78] text-[#1F2937] dark:text-[#CBD5E1]">
          {section.intuition.map((p, idx) => (
            <p key={idx}>
              <RichMathText text={p} />
            </p>
          ))}
        </div>
      </section>

      {/* 3. Definisi & Teorema Kunci */}
      <section className="space-y-4" aria-labelledby="theorems-heading">
        <h2
          id="theorems-heading"
          className="font-sans text-lg sm:text-[19px] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]"
        >
          Definisi &amp; Teorema Kunci
        </h2>

        <div className="space-y-3.5">
          {section.formulas.map((item, idx) => {
            const proofOpen = Boolean(openProofs[idx]);
            return (
              <div
                key={idx}
                className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#11151E] border border-[#E5E7EB] dark:border-[#1E2430] shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:shadow-none space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wide text-[#111827] dark:text-[#F8FAFC]">
                    <RichMathText text={item.label} />
                  </span>
                  {item.graphTest && (
                    <button
                      type="button"
                      onClick={() => onLoadGraphPreset(item.graphTest!, true)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#E05A47] dark:text-[#F06A57] hover:underline cursor-pointer"
                    >
                      <LineChart className="w-3.5 h-3.5" />
                      Simulasikan
                    </button>
                  )}
                </div>

                <div className="py-1 text-[#111827] dark:text-[#F8FAFC]">
                  <MathFormula latex={item.latex} display />
                </div>

                <p className="text-[14.5px] text-[#4B5563] dark:text-[#94A3B8] leading-[1.72]">
                  <RichMathText text={item.note} />
                </p>

                {item.proof && (
                  <div className="pt-2.5 border-t border-[#E5E7EB] dark:border-[#1E2430]">
                    <button
                      type="button"
                      onClick={() => toggleProof(idx)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] cursor-pointer"
                    >
                      {proofOpen ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                      {proofOpen
                        ? 'Sembunyikan Gagasan Bukti'
                        : 'Gagasan Bukti / Catatan'}
                    </button>
                    <AnimatePresence initial={false}>
                      {proofOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="mt-2 text-[14px] text-[#4B5563] dark:text-[#94A3B8] leading-relaxed">
                            <RichMathText text={item.proof} />
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Contoh Soal Terbimbing — Interactive Step-by-Step Reveal synced with 60fps Canvas */}
      <section className="space-y-4" aria-labelledby="examples-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="examples-heading"
            className="font-sans text-lg sm:text-[19px] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]"
          >
            Contoh Soal Terbimbing
          </h2>
          <span className="text-[11.5px] font-mono text-[#6B7280] dark:text-[#94A3B8]">
            Klik langkah untuk menganimasikan grafik
          </span>
        </div>

        <div className="space-y-4">
          {section.examples.map((ex, idx) => {
            const count = revealedSteps[idx] ?? 0;
            const allRevealed = count >= ex.steps.length;
            const visibleSteps = ex.steps.slice(0, count);

            return (
              <div
                key={idx}
                className="rounded-xl bg-white dark:bg-[#11151E] border border-[#E5E7EB] dark:border-[#1E2430] shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:shadow-none overflow-hidden"
              >
                {/* Example Question Header */}
                <div className="p-4 sm:p-5 space-y-2 border-b border-[#E5E7EB] dark:border-[#1E2430]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-mono text-[#6B7280] dark:text-[#94A3B8] tabular-nums">
                      Contoh {idx + 1} · <RichMathText text={ex.title} />
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-[11px] font-mono tabular-nums text-[#6B7280] dark:text-[#94A3B8]">
                        {count}/{ex.steps.length} langkah
                      </span>
                      {count > 0 && (
                        <button
                          type="button"
                          onClick={() => handleResetExampleSteps(idx)}
                          title="Ulangi langkah dari awal"
                          className="p-1 rounded-md text-[#6B7280] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] hover:bg-[#F3F4F6] dark:hover:bg-[#1E2430] transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-[15px] font-medium text-[#111827] dark:text-[#F8FAFC] leading-relaxed">
                    <RichMathText text={ex.problem} />
                  </p>
                </div>

                {/* Revealed Steps List with Motion Reveal */}
                <div className="p-4 sm:p-5 space-y-3 bg-[#FAFAF9]/60 dark:bg-[#0B0D12]/40">
                  <ol className="space-y-2.5">
                    <AnimatePresence initial={false}>
                      {visibleSteps.map((step, sIdx) => {
                        const stepKey = `${idx}-${sIdx}`;
                        const isActive = activeStepKey === stepKey;
                        return (
                          <motion.li
                            key={stepKey}
                            initial={{ opacity: 0, height: 0, y: -6 }}
                            animate={{ opacity: 1, height: 'auto', y: 0 }}
                            exit={{ opacity: 0, height: 0, y: -4 }}
                            transition={{
                              duration: 0.24,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="overflow-hidden"
                          >
                            <button
                              type="button"
                              onClick={() => handleActivateStep(idx, ex, sIdx)}
                              className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                                isActive
                                  ? 'bg-white dark:bg-[#11151E] border-[#E05A47] dark:border-[#F06A57] shadow-[0_2px_12px_rgba(224,90,71,0.08)]'
                                  : 'bg-white/80 dark:bg-[#11151E]/80 border-[#E5E7EB] dark:border-[#1E2430] hover:border-[#D1D5DB] dark:hover:border-[#334155]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 text-xs font-semibold text-[#111827] dark:text-[#F8FAFC]">
                                  <span
                                    className={`font-mono px-1.5 py-0.5 rounded text-[11px] tabular-nums ${
                                      isActive
                                        ? 'bg-[#E05A47] text-white'
                                        : 'bg-[#F3F4F6] dark:bg-[#1E2430] text-[#4B5563] dark:text-[#94A3B8]'
                                    }`}
                                  >
                                    Langkah {sIdx + 1}
                                  </span>
                                  <span>
                                    <RichMathText text={step.title} />
                                  </span>
                                </div>
                                <span
                                  className={`inline-flex items-center gap-1 text-[11px] font-medium shrink-0 ${
                                    isActive
                                      ? 'text-[#E05A47] dark:text-[#F06A57]'
                                      : 'text-[#6B7280] dark:text-[#94A3B8]'
                                  }`}
                                >
                                  <Play className="w-3 h-3 fill-current" />
                                  <span className="hidden sm:inline">
                                    {isActive ? 'Aktif di Grafik' : 'Putar'}
                                  </span>
                                </span>
                              </div>

                              {step.latex && (
                                <div className="py-1 text-[#111827] dark:text-[#F8FAFC] overflow-x-auto">
                                  <MathFormula latex={step.latex} display />
                                </div>
                              )}

                              <p className="text-[14px] text-[#4B5563] dark:text-[#94A3B8] leading-[1.68]">
                                <RichMathText text={step.explanation} />
                              </p>
                            </button>
                          </motion.li>
                        );
                      })}
                    </AnimatePresence>
                  </ol>

                  {/* Final Answer smoothly appears once all steps are revealed */}
                  <AnimatePresence initial={false}>
                    {allRevealed && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="mt-1 px-4 py-3 rounded-xl bg-[#059669]/8 dark:bg-[#10B981]/10 border border-[#059669]/25 dark:border-[#34D399]/25 flex flex-wrap items-center justify-between gap-2 text-[14.5px]">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#059669] dark:text-[#34D399]">
                              Hasil Akhir:
                            </span>
                            <span className="text-[#111827] dark:text-[#F8FAFC]">
                              <MathFormula latex={ex.answerLatex} />
                            </span>
                          </div>
                          {ex.graphTest && (
                            <button
                              type="button"
                              onClick={() => onLoadGraphPreset(ex.graphTest!, true)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#059669] dark:text-[#34D399] hover:underline cursor-pointer"
                            >
                              <Play className="w-3 h-3 fill-current" />
                              Putar Ulang Animasi
                            </button>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Progressive Reveal Controls */}
                  {!allRevealed && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleRevealNextStep(idx, ex)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E05A47] hover:bg-[#C94836] text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>
                          {count === 0
                            ? 'Buka Langkah 1 & Animasikan'
                            : `Buka Langkah ${count + 1}`}
                        </span>
                      </button>

                      {ex.steps.length - count > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRevealAllSteps(idx, ex)}
                          className="text-xs font-medium text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] cursor-pointer"
                        >
                          Tampilkan semua ({ex.steps.length} langkah)
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Kesalahan Umum */}
      {section.pitfalls.length > 0 && (
        <section className="space-y-3.5" aria-labelledby="pitfalls-heading">
          <h2
            id="pitfalls-heading"
            className="font-sans text-lg sm:text-[19px] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]"
          >
            Kesalahan Umum yang Perlu Dihindari
          </h2>
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#1E2430] rounded-xl bg-white dark:bg-[#11151E] border border-[#E5E7EB] dark:border-[#1E2430] px-4 sm:px-5">
            {section.pitfalls.map((pit, idx) => (
              <div
                key={idx}
                className="py-4 space-y-1.5 text-[14.5px] leading-[1.72]"
              >
                <p className="text-[#111827] dark:text-[#F8FAFC]">
                  <span className="font-semibold text-[#E05A47] dark:text-[#F06A57] mr-1.5">
                    Kekeliruan:
                  </span>
                  <RichMathText text={pit.misconception} />
                </p>
                <p className="text-[#4B5563] dark:text-[#94A3B8]">
                  <span className="font-semibold text-[#059669] dark:text-[#34D399] mr-1.5">
                    Perbaikan:
                  </span>
                  <RichMathText text={pit.correction} />
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Sequential Previous / Next Pagination */}
      <nav
        aria-label="Navigasi subbab"
        className="pt-6 border-t border-[#E5E7EB] dark:border-[#1E2430] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
      >
        {prevSection ? (
          <button
            type="button"
            onClick={() => onNavigate(prevSection.id)}
            className="flex items-center gap-2.5 py-2.5 px-3.5 rounded-xl border border-[#E5E7EB] dark:border-[#1E2430] bg-white dark:bg-[#11151E] hover:border-[#E05A47] dark:hover:border-[#F06A57] text-left transition-colors cursor-pointer sm:max-w-[48%]"
          >
            <ArrowLeft className="w-4 h-4 text-[#6B7280] shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-mono tabular-nums text-[#6B7280] dark:text-[#94A3B8]">
                Sebelumnya · hal. {prevSection.page}
              </div>
              <div className="text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] truncate">
                {prevSection.code !== 'R&P' ? `${prevSection.code} ` : ''}
                {prevSection.titleId}
              </div>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextSection ? (
          <button
            type="button"
            onClick={() => onNavigate(nextSection.id)}
            className="flex items-center justify-end gap-2.5 py-2.5 px-3.5 rounded-xl border border-[#E5E7EB] dark:border-[#1E2430] bg-white dark:bg-[#11151E] hover:border-[#E05A47] dark:hover:border-[#F06A57] text-right transition-colors cursor-pointer sm:max-w-[48%] sm:ml-auto"
          >
            <div className="min-w-0">
              <div className="text-[11px] font-mono tabular-nums text-[#6B7280] dark:text-[#94A3B8]">
                Berikutnya · hal. {nextSection.page}
              </div>
              <div className="text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] truncate">
                {nextSection.code !== 'R&P' ? `${nextSection.code} ` : ''}
                {nextSection.titleId}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#6B7280] shrink-0" />
          </button>
        ) : (
          <div />
        )}
      </nav>
    </article>
  );
};
