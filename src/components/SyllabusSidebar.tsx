import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { CURRICULUM } from '../data/curriculum';
import { LessonSection } from '../types/curriculum';

type StatusFilter = 'all' | 'remaining' | 'completed';

interface SyllabusSidebarProps {
  activeSectionId: string;
  completedIds: Set<string>;
  isOpen: boolean;
  onClose: () => void;
  onSelectSection: (sectionId: string) => void;
  onResetProgress: () => void;
}

export const SyllabusSidebar: React.FC<SyllabusSidebarProps> = ({
  activeSectionId,
  completedIds,
  isOpen,
  onClose,
  onSelectSection,
  onResetProgress,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [expandedChapters, setExpandedChapters] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: true,
    4: true,
  });
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleChapter = (chapterId: number) => {
    setExpandedChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const filteredCurriculum = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CURRICULUM.map((chapter) => {
      const matching = chapter.sections.filter((sec: LessonSection) => {
        const done = completedIds.has(sec.id);
        if (statusFilter === 'completed' && !done) return false;
        if (statusFilter === 'remaining' && done) return false;
        if (!q) return true;
        const text = `${sec.code} ${sec.titleEn} ${sec.titleId} hal. ${sec.page} p. ${sec.page} ${chapter.titleEn} ${chapter.titleId} ${sec.subtitle}`.toLowerCase();
        return text.includes(q);
      });
      return { ...chapter, filteredSections: matching };
    }).filter((c) => c.filteredSections.length > 0);
  }, [searchQuery, statusFilter, completedIds]);

  const isFiltering = searchQuery.trim().length > 0 || statusFilter !== 'all';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Silabus Kalkulus Bab 1 hingga 4"
        className="relative z-10 w-[360px] max-w-[88vw] h-full flex flex-col bg-[#FAFAF9] dark:bg-[#0B0D12] border-r border-[#E5E7EB] dark:border-[#1E2430] shadow-xl"
      >
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-[#E5E7EB] dark:border-[#1E2430] space-y-3 bg-white dark:bg-[#11151E]">
          <div className="flex items-center justify-between">
            <span className="font-sans text-sm font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
              Silabus Materi (Bab 1–4)
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup silabus"
              className="p-1.5 rounded-md text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] hover:bg-[#F3F4F6] dark:hover:bg-[#1E2430] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari topik, subbab, atau hal. 118..."
              aria-label="Cari materi silabus"
              className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border border-[#E5E7EB] dark:border-[#1E2430] bg-[#FAFAF9] dark:bg-[#0B0D12] text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E05A47]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F8FAFC] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#F3F4F6] dark:bg-[#0B0D12] border border-[#E5E7EB] dark:border-[#1E2430]">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'remaining', label: 'Belum' },
                { id: 'completed', label: 'Selesai' },
              ] as Array<{ id: StatusFilter; label: string }>
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`flex-1 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  statusFilter === f.id
                    ? 'bg-white dark:bg-[#1E2430] text-[#111827] dark:text-[#F8FAFC] shadow-2xs'
                    : 'text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chapters & Sections */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
          {filteredCurriculum.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-2">
              <p className="text-xs text-[#71717A] dark:text-[#9CA3AF]">
                Tidak ada subbab yang cocok dengan pencarian Anda.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="text-xs font-medium text-[#E05A47] dark:text-[#F06A57] hover:underline cursor-pointer"
              >
                Tampilkan semua materi
              </button>
            </div>
          ) : (
            filteredCurriculum.map((chapter) => {
              const isExpanded = isFiltering || Boolean(expandedChapters[chapter.id]);
              const doneCount = chapter.sections.filter((s) => completedIds.has(s.id)).length;
              return (
                <div key={chapter.id} className="pb-1">
                  <button
                    type="button"
                    onClick={() => toggleChapter(chapter.id)}
                    aria-expanded={isExpanded}
                    className="w-full flex items-start gap-1.5 px-2 py-2 rounded-lg text-left hover:bg-[#ECECE8] dark:hover:bg-[#151921] transition-colors cursor-pointer"
                  >
                    <span className="mt-0.5 text-[#71717A] shrink-0">
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#18181B] dark:text-[#F3F4F6] leading-snug">
                        {chapter.number} {chapter.titleEn} — {chapter.titleId}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-[#71717A] dark:text-[#9CA3AF] mt-0.5">
                        hal. {chapter.startPage} · {doneCount}/{chapter.sections.length} selesai
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <ul className="mt-1 space-y-0.5 pl-2">
                      {chapter.filteredSections.map((sec) => {
                        const active = sec.id === activeSectionId;
                        const done = completedIds.has(sec.id);
                        return (
                          <li key={sec.id}>
                            <button
                              type="button"
                              onClick={() => {
                                onSelectSection(sec.id);
                                onClose();
                              }}
                              aria-current={active ? 'page' : undefined}
                              className={`w-full flex items-start justify-between gap-2 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#E05A47]/12 text-[#C94836] dark:bg-[#F06A57]/15 dark:text-[#F06A57]'
                                  : 'text-[#3F3F46] dark:text-[#D4D4D8] hover:bg-[#ECECE8] dark:hover:bg-[#151921]'
                              }`}
                            >
                              <div className="flex items-start gap-2 min-w-0">
                                <span className="mt-0.5 shrink-0">
                                  {done ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                                  ) : (
                                    <Circle className="w-3.5 h-3.5 text-[#D4D4D8] dark:text-[#3F4654]" />
                                  )}
                                </span>
                                <span className={`text-xs leading-snug ${active ? 'font-semibold' : ''}`}>
                                  {sec.code !== 'R&P' && (
                                    <span className="font-mono tabular-nums mr-1 opacity-75">
                                      {sec.code}
                                    </span>
                                  )}
                                  {sec.titleEn} — {sec.titleId}
                                </span>
                              </div>
                              <span className="text-[11px] font-mono tabular-nums text-[#71717A] dark:text-[#9CA3AF] shrink-0 mt-0.5">
                                hal. {sec.page}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })
          )}
        </nav>

        {/* Quiet Progress Reset Footer */}
        {completedIds.size > 0 && (
          <div className="px-4 py-3 border-t border-[#E5E7EB] dark:border-[#272C36] bg-white dark:bg-[#151921]">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs text-[#71717A] dark:text-[#9CA3AF] hover:text-[#18181B] dark:hover:text-[#F3F4F6] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Atur ulang progres belajar
              </button>
            ) : (
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#52525B] dark:text-[#A1A1AA]">Hapus semua progres?</span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="font-semibold text-[#E05A47] dark:text-[#F06A57] hover:underline cursor-pointer"
                  >
                    Ya, Hapus
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-[#71717A] hover:text-[#18181B] dark:hover:text-[#F3F4F6] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
