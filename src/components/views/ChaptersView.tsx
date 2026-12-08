import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, RotateCcw, Search } from 'lucide-react';
import { CURRICULUM, TOTAL_SECTIONS } from '../../data/curriculum';
import { LessonSection } from '../../types/curriculum';
import { RichMathText } from '../MathFormula';

interface ChaptersViewProps {
  activeSectionId: string;
  completedIds: Set<string>;
  onSelectSection: (sectionId: string) => void;
  onToggleComplete: (sectionId: string) => void;
  onResetProgress: () => void;
}

type ChapterFilter = 'all' | 1 | 2 | 3 | 4;
type StatusFilter = 'all' | 'remaining' | 'completed';

export const ChaptersView: React.FC<ChaptersViewProps> = ({
  activeSectionId,
  completedIds,
  onSelectSection,
  onToggleComplete,
  onResetProgress,
}) => {
  const [query, setQuery] = useState('');
  const [chapterFilter, setChapterFilter] = useState<ChapterFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [confirmReset, setConfirmReset] = useState(false);

  const progressPct = Math.round((completedIds.size / TOTAL_SECTIONS) * 100);

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURRICULUM.filter(
      (ch) => chapterFilter === 'all' || ch.id === chapterFilter
    )
      .map((ch) => {
        const sections = ch.sections.filter((sec: LessonSection) => {
          const done = completedIds.has(sec.id);
          if (statusFilter === 'completed' && !done) return false;
          if (statusFilter === 'remaining' && done) return false;
          if (!q) return true;
          const haystack = `${sec.code} ${sec.titleEn} ${sec.titleId} hal. ${sec.page} p. ${sec.page} ${sec.subtitle} ${ch.titleEn} ${ch.titleId}`.toLowerCase();
          return haystack.includes(q);
        });
        return { ...ch, filteredSections: sections };
      })
      .filter((ch) => ch.filteredSections.length > 0);
  }, [query, chapterFilter, statusFilter, completedIds]);

  return (
    <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-10">
      {/* Editorial Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5E7EB] dark:border-[#272C36]">
        <div className="space-y-2 max-w-[60ch]">
          <p className="text-xs font-mono text-[#71717A] dark:text-[#9CA3AF]">
            Silabus Lengkap · Bab 1–4 · Hal. 55–274
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#18181B] dark:text-[#F3F4F6] tracking-tight">
            Daftar Bab &amp; Subbab Kalkulus
          </h1>
          <p className="text-[15.5px] leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            Pilih subbab mana pun untuk membuka penjelasan terstruktur, contoh soal bertahap,
            dan simulasi grafik interaktif yang selaras dengan materi.
          </p>
        </div>

        <div className="md:text-right space-y-2 shrink-0 min-w-[210px]">
          <div className="flex md:justify-end items-baseline gap-2 text-xs font-mono tabular-nums">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">Progres belajar</span>
            <span className="text-sm font-semibold text-[#18181B] dark:text-[#F3F4F6]">
              {completedIds.size}/{TOTAL_SECTIONS} ({progressPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full bg-[#E5E7EB] dark:bg-[#272C36] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0F766E] dark:bg-[#2DD4BF] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {completedIds.size > 0 && (
            <div className="flex md:justify-end">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#71717A] hover:text-[#E05A47] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset progres</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-2 text-[11px]">
                  <span className="text-[#52525B] dark:text-[#A1A1AA]">
                    Hapus semua tanda selesai?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="font-medium text-[#E05A47] hover:underline cursor-pointer"
                  >
                    Ya
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-[#71717A] hover:text-[#18181B] dark:hover:text-[#F3F4F6] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari topik, kode (mis. 2.5), atau halaman (hal. 118)..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2D3340] bg-white dark:bg-[#151921] text-sm text-[#18181B] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E05A47] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 rounded-lg bg-[#ECECE8] dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#272C36]">
            {(
              [
                { id: 'all', label: 'Semua Bab' },
                { id: 1, label: 'Bab 1' },
                { id: 2, label: 'Bab 2' },
                { id: 3, label: 'Bab 3' },
                { id: 4, label: 'Bab 4' },
              ] as const
            ).map((item) => (
              <button
                key={String(item.id)}
                type="button"
                onClick={() => setChapterFilter(item.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  chapterFilter === item.id
                    ? 'bg-white dark:bg-[#232834] text-[#18181B] dark:text-[#F3F4F6] shadow-2xs'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F3F4F6]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center p-1 rounded-lg bg-[#ECECE8] dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#272C36]">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'remaining', label: 'Belum' },
                { id: 'completed', label: 'Selesai' },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-white dark:bg-[#232834] text-[#18181B] dark:text-[#F3F4F6] shadow-2xs'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F3F4F6]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chapters & Sub-sections Index */}
      {filteredChapters.length === 0 ? (
        <div className="py-16 text-center border border-[#E5E7EB] dark:border-[#272C36] rounded-xl bg-white dark:bg-[#151921]">
          <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Tidak ditemukan subbab yang cocok dengan pencarian Anda.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setChapterFilter('all');
              setStatusFilter('all');
            }}
            className="mt-3 text-xs font-medium text-[#E05A47] dark:text-[#F06A57] hover:underline cursor-pointer"
          >
            Tampilkan semua subbab
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {filteredChapters.map((chapter) => {
            const chapterDone = chapter.sections.filter((s) =>
              completedIds.has(s.id)
            ).length;
            return (
              <section key={chapter.id} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-[#272C36]">
                  <div>
                    <p className="text-xs font-mono text-[#E05A47] dark:text-[#F06A57] tabular-nums">
                      Bab {chapter.number} · Mulai hal. {chapter.startPage}
                    </p>
                    <h2 className="mt-0.5 font-serif text-xl sm:text-2xl font-semibold text-[#18181B] dark:text-[#F3F4F6]">
                      {chapter.titleEn}{' '}
                      <span className="font-sans text-base font-normal text-[#52525B] dark:text-[#A1A1AA]">
                        — {chapter.titleId}
                      </span>
                    </h2>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#71717A] dark:text-[#9CA3AF]">
                    {chapterDone}/{chapter.sections.length} subbab selesai
                  </span>
                </div>

                <div className="bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#272C36] rounded-xl divide-y divide-[#E5E7EB]/75 dark:divide-[#272C36] overflow-hidden">
                  {chapter.filteredSections.map((sec) => {
                    const isDone = completedIds.has(sec.id);
                    const isActive = sec.id === activeSectionId;
                    return (
                      <div
                        key={sec.id}
                        className={`group flex items-center justify-between gap-4 px-4 sm:px-5 py-3.5 transition-colors ${
                          isActive
                            ? 'bg-[#E05A47]/[0.06] dark:bg-[#F06A57]/10'
                            : 'hover:bg-[#F8F8F6] dark:hover:bg-[#1B202B]'
                        }`}
                      >
                        <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => onToggleComplete(sec.id)}
                            aria-label={
                              isDone
                                ? `Tandai ${sec.titleId} belum selesai`
                                : `Tandai ${sec.titleId} selesai`
                            }
                            className="mt-0.5 sm:mt-0 shrink-0 text-[#9CA3AF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer"
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                            ) : (
                              <Circle className="w-4 h-4" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onSelectSection(sec.id)}
                            className="text-left min-w-0 flex-1 cursor-pointer"
                          >
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                              <span className="font-mono text-xs font-semibold tabular-nums text-[#E05A47] dark:text-[#F06A57] min-w-[2.4rem]">
                                {sec.code}
                              </span>
                              <span className="text-sm font-medium text-[#18181B] dark:text-[#F3F4F6] group-hover:text-[#E05A47] dark:group-hover:text-[#F06A57] transition-colors">
                                {sec.titleEn}
                              </span>
                              <span className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                                — {sec.titleId}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-[#71717A] dark:text-[#9CA3AF] line-clamp-1 sm:pl-[2.9rem]">
                              <RichMathText text={sec.subtitle} />
                            </p>
                          </button>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <span className="hidden sm:inline text-xs font-mono tabular-nums text-[#71717A] dark:text-[#9CA3AF]">
                            hal. {sec.page} · {sec.estimatedMinutes} mnt
                          </span>
                          <span className="sm:hidden text-xs font-mono tabular-nums text-[#71717A] dark:text-[#9CA3AF]">
                            hal. {sec.page}
                          </span>

                          <button
                            type="button"
                            onClick={() => onSelectSection(sec.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#18181B] dark:text-[#F3F4F6] group-hover:text-[#E05A47] dark:group-hover:text-[#F06A57] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <span className="hidden md:inline">Buka</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
