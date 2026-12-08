import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { GraphPresetSpec, LessonSection, PracticeQuestion, QuizScoreRecord } from '../../types/curriculum';
import {
  analyzeLimit,
  compileMathExpression,
  computeIntegralValue,
  formatMathVal,
  verifyUserMathAnswer,
} from '../../lib/mathEngine';
import { MathFormula, RichMathText } from '../MathFormula';

interface PracticeScratchpadTabProps {
  section: LessonSection;
  savedScore?: QuizScoreRecord;
  onScoreUpdate: (sectionId: string, record: QuizScoreRecord) => void;
  onSendToGraph: (preset: GraphPresetSpec) => void;
}

interface QuestionAttempt {
  selectedOption?: number;
  textAnswer: string;
  status: 'unanswered' | 'correct' | 'incorrect';
  showHint: boolean;
  showSolution: boolean;
}

type ScratchMode = 'derivative' | 'limit' | 'integral' | 'evaluate';

export const PracticeScratchpadTab: React.FC<PracticeScratchpadTabProps> = ({
  section,
  savedScore,
  onScoreUpdate,
  onSendToGraph,
}) => {
  const [subView, setSubView] = useState<'practice' | 'scratchpad'>('practice');
  const [attempts, setAttempts] = useState<Record<string, QuestionAttempt>>({});

  // Scratchpad calculator state
  const [scratchExpr, setScratchExpr] = useState(section.defaultGraph.expr);
  const [scratchMode, setScratchMode] = useState<ScratchMode>(
    section.chapterId === 1
      ? 'limit'
      : section.chapterId === 4
      ? 'integral'
      : 'derivative'
  );
  const [scratchValX, setScratchValX] = useState(section.defaultGraph.c ?? section.defaultGraph.x0 ?? 1);
  const [scratchA, setScratchA] = useState(section.defaultGraph.a ?? 0);
  const [scratchB, setScratchB] = useState(section.defaultGraph.b ?? 2);

  // Per-section notes saved in localStorage
  const notesKey = `calc_workbench_notes_${section.id}`;
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const initial: Record<string, QuestionAttempt> = {};
    section.questions.forEach((q) => {
      initial[q.id] = {
        textAnswer: '',
        status: 'unanswered',
        showHint: false,
        showSolution: false,
      };
    });
    setAttempts(initial);
    setScratchExpr(section.defaultGraph.expr);
    setScratchMode(
      section.chapterId === 1
        ? 'limit'
        : section.chapterId === 4
        ? 'integral'
        : 'derivative'
    );
    setScratchValX(section.defaultGraph.c ?? section.defaultGraph.x0 ?? 1);
    setScratchA(section.defaultGraph.a ?? 0);
    setScratchB(section.defaultGraph.b ?? 2);
    try {
      setNotes(window.localStorage.getItem(notesKey) ?? '');
    } catch {
      setNotes('');
    }
  }, [section, notesKey]);

  const handleNotesChange = (val: string) => {
    setNotes(val);
    try {
      window.localStorage.setItem(notesKey, val);
    } catch {
      // Ignore storage errors
    }
  };

  const computeAndNotify = (nextAttempts: Record<string, QuestionAttempt>) => {
    let answered = 0;
    let correct = 0;
    section.questions.forEach((q) => {
      const a = nextAttempts[q.id];
      if (a && a.status !== 'unanswered') {
        answered += 1;
        if (a.status === 'correct') correct += 1;
      }
    });
    const bestCorrect = Math.max(savedScore?.bestCorrect ?? 0, correct);
    onScoreUpdate(section.id, {
      answered,
      correct,
      total: section.questions.length,
      bestCorrect,
    });
  };

  const handleSelectMcq = (q: PracticeQuestion, optIdx: number) => {
    const isCorrect = optIdx === q.correctOptionIndex;
    setAttempts((prev) => {
      const cur = prev[q.id] ?? {
        textAnswer: '',
        status: 'unanswered',
        showHint: false,
        showSolution: false,
      };
      const next = {
        ...prev,
        [q.id]: {
          ...cur,
          selectedOption: optIdx,
          status: isCorrect ? ('correct' as const) : ('incorrect' as const),
        },
      };
      computeAndNotify(next);
      return next;
    });
  };

  const handleCheckText = (q: PracticeQuestion) => {
    const cur = attempts[q.id];
    if (!cur) return;
    const isCorrect = verifyUserMathAnswer(
      cur.textAnswer,
      q.correctNumeric,
      q.correctExpr,
      q.tolerance ?? 0.015
    );
    setAttempts((prev) => {
      const next = {
        ...prev,
        [q.id]: {
          ...prev[q.id],
          status: isCorrect ? ('correct' as const) : ('incorrect' as const),
        },
      };
      computeAndNotify(next);
      return next;
    });
  };

  const handleResetQuiz = () => {
    const reset: Record<string, QuestionAttempt> = {};
    section.questions.forEach((q) => {
      reset[q.id] = {
        textAnswer: '',
        status: 'unanswered',
        showHint: false,
        showSolution: false,
      };
    });
    setAttempts(reset);
  };

  const totalCount = section.questions.length;
  const answeredCount = section.questions.filter(
    (q) => attempts[q.id]?.status && attempts[q.id].status !== 'unanswered'
  ).length;
  const correctCount = section.questions.filter((q) => attempts[q.id]?.status === 'correct').length;
  const scorePct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  // Compiled scratchpad expression
  const compiledScratch = useMemo(() => compileMathExpression(scratchExpr), [scratchExpr]);

  const scratchLimit = useMemo(() => {
    if (compiledScratch.error || scratchMode !== 'limit') return null;
    return analyzeLimit(compiledScratch, scratchValX, 0.25);
  }, [compiledScratch, scratchMode, scratchValX]);

  const scratchIntegral = useMemo(() => {
    if (compiledScratch.error || scratchMode !== 'integral') return null;
    return computeIntegralValue(compiledScratch.evalF, scratchA, scratchB, 100, 'exact');
  }, [compiledScratch, scratchMode, scratchA, scratchB]);

  return (
    <div className="flex flex-col h-full bg-[#F8F8F6] dark:bg-[#0E1116]">
      {/* Sub-navigation bar */}
      <div className="px-4 py-2.5 border-b border-[#E5E7EB] dark:border-[#272C36] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSubView('practice')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              subView === 'practice'
                ? 'bg-[#E05A47] text-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800'
            }`}
          >
            Latihan Soal ({correctCount}/{totalCount})
          </button>
          <button
            type="button"
            onClick={() => setSubView('scratchpad')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              subView === 'scratchpad'
                ? 'bg-[#E05A47] text-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            Coret-Coretan &amp; Kalkulator
          </button>
        </div>

        {subView === 'practice' && answeredCount > 0 && (
          <button
            type="button"
            onClick={handleResetQuiz}
            className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Ulangi
          </button>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
        {subView === 'practice' ? (
          <>
            {/* Score Summary for Review Sections or Completed Practice */}
            {(section.kind !== 'lesson' || answeredCount === totalCount) && (
              <div className="pb-4 border-b border-[#E5E7EB] dark:border-[#272C36] flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {section.kind !== 'lesson' ? 'Ringkasan Skor Tinjauan' : 'Ringkasan Latihan'}
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 font-mono tabular-nums">
                    Terjawab {answeredCount}/{totalCount} · Skor {correctCount}/{totalCount} ({scorePct}%)
                    {savedScore && savedScore.bestCorrect > 0 && (
                      <> · Terbaik {savedScore.bestCorrect}/{totalCount}</>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="px-2.5 py-1 text-xs font-medium rounded border border-[#E5E7EB] dark:border-[#272C36] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  Coba Lagi
                </button>
              </div>
            )}

            {/* Question List (Clean Hairline Separators, No Heavy Cards) */}
            <div className="divide-y divide-[#E5E7EB] dark:divide-[#27272A]">
              {section.questions.map((q, idx) => {
                const st = attempts[q.id] ?? {
                  textAnswer: '',
                  status: 'unanswered',
                  showHint: false,
                  showSolution: false,
                };

                return (
                  <div key={q.id} className="py-5 first:pt-0 space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                          Soal {idx + 1} dari {totalCount} ·{' '}
                          {q.type === 'mcq'
                            ? 'Pilihan ganda'
                            : q.type === 'symbolic'
                            ? 'Ekspresi simbolik'
                            : 'Jawaban numerik'}
                        </div>
                        <div className="text-sm leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                          <RichMathText text={q.prompt} />
                        </div>
                        {q.promptLatex && <MathFormula latex={q.promptLatex} display />}
                      </div>

                      {st.status !== 'unanswered' && (
                        <div
                          className={`shrink-0 inline-flex items-center gap-1 text-xs font-medium ${
                            st.status === 'correct'
                              ? 'text-[#0F766E] dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {st.status === 'correct' ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Benar</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4" />
                              <span>Belum tepat</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    {/* MCQ Options */}
                    {q.type === 'mcq' && q.options && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, optIdx) => {
                          const selected = st.selectedOption === optIdx;
                          let cls =
                            'border-[#E5E7EB] dark:border-[#272C36] bg-white dark:bg-[#151921] text-zinc-800 dark:text-zinc-200 hover:border-zinc-400 dark:hover:border-zinc-600';
                          if (selected && st.status === 'correct') {
                            cls =
                              'border-[#0F766E] bg-emerald-500/10 text-emerald-950 dark:text-emerald-200';
                          } else if (selected && st.status === 'incorrect') {
                            cls =
                              'border-rose-500 bg-rose-500/10 text-rose-950 dark:text-rose-200';
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => handleSelectMcq(q, optIdx)}
                              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-md border text-left text-sm transition-colors cursor-pointer ${cls}`}
                            >
                              <span className="font-mono text-xs text-zinc-400 shrink-0">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              <span>
                                <RichMathText text={opt} />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Numeric or Symbolic Input */}
                    {(q.type === 'numeric' || q.type === 'symbolic') && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleCheckText(q);
                        }}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <input
                          type="text"
                          value={st.textAnswer}
                          onChange={(e) =>
                            setAttempts((prev) => ({
                              ...prev,
                              [q.id]: { ...prev[q.id], textAnswer: e.target.value },
                            }))
                          }
                          placeholder={q.placeholder ?? 'Ketik jawaban (contoh: 3/2 atau 2*x)'}
                          className="w-56 px-3 py-1.5 text-sm font-mono rounded-md border border-[#E5E7EB] dark:border-[#272C36] bg-white dark:bg-[#151921] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#E05A47]"
                        />
                        {q.unit && (
                          <span className="text-xs font-mono text-zinc-500">{q.unit}</span>
                        )}
                        <button
                          type="submit"
                          className="px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[#E05A47] text-white hover:bg-[#C94836] transition-colors cursor-pointer"
                        >
                          Periksa Jawaban
                        </button>
                      </form>
                    )}

                    {/* Hint & Solution Controls */}
                    <div className="flex items-center gap-4 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          setAttempts((prev) => ({
                            ...prev,
                            [q.id]: { ...prev[q.id], showHint: !prev[q.id]?.showHint },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        {st.showHint ? 'Tutup Petunjuk' : 'Petunjuk'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAttempts((prev) => ({
                            ...prev,
                            [q.id]: { ...prev[q.id], showSolution: !prev[q.id]?.showSolution },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[#E05A47] dark:text-[#F06A57] font-medium hover:underline cursor-pointer"
                      >
                        <BookOpenCheck className="w-3.5 h-3.5" />
                        {st.showSolution ? 'Tutup Pembahasan' : 'Lihat Pembahasan'}
                      </button>
                    </div>

                    {st.showHint && (
                      <div className="p-3 rounded-lg bg-[#FDF8F3] dark:bg-[#221D17] border border-[#EED9C4] dark:border-[#4A3B28] text-xs text-[#3F3F46] dark:text-[#D4D4D8] leading-relaxed">
                        <span className="font-semibold text-[#B45309] dark:text-[#FBBF24] mr-1">
                          Petunjuk:
                        </span>
                        <RichMathText text={q.hint} />
                      </div>
                    )}

                    {st.showSolution && (
                      <div className="p-3 rounded-lg bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#272C36] text-xs text-[#3F3F46] dark:text-[#D4D4D8] space-y-1.5 leading-relaxed">
                        <div className="font-semibold text-[#18181B] dark:text-[#F3F4F6]">
                          Pembahasan Langkah demi Langkah
                        </div>
                        <ol className="list-decimal list-inside space-y-1">
                          {q.solutionSteps.map((step, sIdx) => (
                            <li key={sIdx}>
                              <RichMathText text={step} />
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* SCRATCHPAD & SYMBOLIC CALCULATOR */
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Kalkulator Kalkulus Instan
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    onSendToGraph({
                      expr: scratchExpr,
                      chapterTool:
                        scratchMode === 'limit'
                          ? 1
                          : scratchMode === 'integral'
                          ? 4
                          : 2,
                      c: scratchValX,
                      x0: scratchValX,
                      a: scratchA,
                      b: scratchB,
                    })
                  }
                  disabled={Boolean(compiledScratch.error)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#E05A47] dark:text-[#F06A57] hover:underline disabled:opacity-40 cursor-pointer"
                >
                  Tampilkan di Grafik
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'derivative', label: 'Turunan (d/dx)' },
                    { id: 'limit', label: 'Limit (x → c)' },
                    { id: 'integral', label: 'Integral Tentu' },
                    { id: 'evaluate', label: 'Evaluasi f(a)' },
                  ] as Array<{ id: ScratchMode; label: string }>
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setScratchMode(m.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors cursor-pointer ${
                      scratchMode === m.id
                        ? 'border-[#E05A47] bg-[#E05A47]/10 text-[#E05A47] dark:border-[#3B82F6] dark:text-[#F06A57]'
                        : 'border-[#E5E7EB] dark:border-[#272C36] text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-zinc-500">f(x) =</span>
                <input
                  type="text"
                  value={scratchExpr}
                  onChange={(e) => setScratchExpr(e.target.value)}
                  placeholder="Contoh: x^3 - 3*x + 2"
                  className="flex-1 px-3 py-1.5 text-sm font-mono rounded-md border border-[#E5E7EB] dark:border-[#272C36] bg-white dark:bg-[#151921]"
                />
              </div>

              {scratchMode !== 'integral' ? (
                <div className="flex items-center gap-2 text-xs">
                  <label htmlFor="scratch-x" className="text-zinc-500">
                    {scratchMode === 'limit' ? 'Titik c =' : 'Evaluasi di x ='}
                  </label>
                  <input
                    id="scratch-x"
                    type="number"
                    step={0.25}
                    value={scratchValX}
                    onChange={(e) => setScratchValX(parseFloat(e.target.value) || 0)}
                    className="w-24 px-2.5 py-1 font-mono rounded border border-[#E5E7EB] dark:border-[#272C36] bg-white dark:bg-[#151921]"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="sc-a" className="text-zinc-500">a =</label>
                    <input
                      id="sc-a"
                      type="number"
                      step={0.25}
                      value={scratchA}
                      onChange={(e) => setScratchA(parseFloat(e.target.value) || 0)}
                      className="w-20 px-2 py-1 font-mono rounded border border-[#E5E7EB] dark:border-[#272C36] bg-white dark:bg-[#151921]"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="sc-b" className="text-zinc-500">b =</label>
                    <input
                      id="sc-b"
                      type="number"
                      step={0.25}
                      value={scratchB}
                      onChange={(e) => setScratchB(parseFloat(e.target.value) || 0)}
                      className="w-20 px-2 py-1 font-mono rounded border border-[#E5E7EB] dark:border-[#272C36] bg-white dark:bg-[#151921]"
                    />
                  </div>
                </div>
              )}

              {/* Live Result Output */}
              {compiledScratch.error ? (
                <p className="text-xs text-rose-600 dark:text-rose-400">{compiledScratch.error}</p>
              ) : (
                <div className="p-3.5 rounded-lg bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#272C36] space-y-2 text-sm">
                  {scratchMode === 'derivative' && (
                    <>
                      <div className="text-xs text-zinc-500">Turunan Pertama &amp; Kedua</div>
                      {compiledScratch.dfLatex ? (
                        <MathFormula latex={`f'(x) = ${compiledScratch.dfLatex}`} display />
                      ) : (
                        <div className="text-xs font-mono text-zinc-500">Turunan dihitung secara numerik.</div>
                      )}
                      {compiledScratch.ddfLatex && (
                        <MathFormula latex={`f''(x) = ${compiledScratch.ddfLatex}`} display />
                      )}
                      <div className="text-xs font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                        f′({scratchValX}) = {formatMathVal(compiledScratch.evalDf(scratchValX), 5)}
                      </div>
                    </>
                  )}

                  {scratchMode === 'limit' && scratchLimit && (
                    <div className="space-y-1 text-xs font-mono tabular-nums">
                      <div>Limit kiri (x → {scratchValX}⁻): {formatMathVal(scratchLimit.leftLimit, 5)}</div>
                      <div>Limit kanan (x → {scratchValX}⁺): {formatMathVal(scratchLimit.rightLimit, 5)}</div>
                      <div className="font-semibold text-[#E05A47] dark:text-[#F06A57]">
                        Limit dua arah: {formatMathVal(scratchLimit.twoSided, 5)}
                      </div>
                    </div>
                  )}

                  {scratchMode === 'integral' && scratchIntegral !== null && (
                    <div className="space-y-1">
                      <MathFormula
                        latex={`\\int_{${scratchA}}^{${scratchB}} ${compiledScratch.latex}\\,dx \\approx ${scratchIntegral.toFixed(6)}`}
                        display
                      />
                    </div>
                  )}

                  {scratchMode === 'evaluate' && (
                    <div className="text-sm font-mono tabular-nums">
                      f({scratchValX}) ={' '}
                      <span className="font-semibold text-[#E05A47] dark:text-[#F06A57]">
                        {formatMathVal(compiledScratch.evalF(scratchValX), 6)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Freeform Study Notes Scratchpad */}
            <div className="pt-5 border-t border-[#E5E7EB] dark:border-[#272C36] space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="personal-notes"
                  className="font-serif text-base font-semibold text-zinc-900 dark:text-zinc-100"
                >
                  Coret-Coretan Pribadi (Subbab {section.code})
                </label>
                <span className="text-[11px] text-zinc-400">Tersimpan otomatis</span>
              </div>
              <textarea
                id="personal-notes"
                rows={6}
                value={notes}
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder="Tulis langkah penurunan, catatan rumus, atau hal penting yang ingin diingat di subbab ini..."
                className="w-full p-3 text-sm font-mono leading-relaxed rounded-md border border-[#E5E7EB] dark:border-[#272C36] bg-white dark:bg-[#151921] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#E05A47]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
