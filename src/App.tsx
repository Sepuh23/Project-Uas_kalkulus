import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  BookOpenCheck,
  LineChart,
  Menu,
  Moon,
  PanelLeft,
  Sun,
  X,
} from 'lucide-react';
import {
  TOTAL_SECTIONS,
  getAdjacentSections,
  getChapterById,
  getSectionById,
} from './data/curriculum';
import { GraphPresetSpec, QuizScoreRecord } from './types/curriculum';
import { HomeView } from './components/views/HomeView';

const loadSyllabusSidebar = () =>
  import('./components/SyllabusSidebar').then((m) => ({ default: m.SyllabusSidebar }));
const loadLessonView = () =>
  import('./components/LessonView').then((m) => ({ default: m.LessonView }));
const loadDesmosGrapher = () =>
  import('./components/studio/DesmosGrapher').then((m) => ({ default: m.DesmosGrapher }));
const loadPracticeScratchpadTab = () =>
  import('./components/studio/PracticeScratchpadTab').then((m) => ({
    default: m.PracticeScratchpadTab,
  }));
const loadChaptersView = () =>
  import('./components/views/ChaptersView').then((m) => ({ default: m.ChaptersView }));
const loadCustomFormulaView = () =>
  import('./components/views/CustomFormulaView').then((m) => ({
    default: m.CustomFormulaView,
  }));
const loadAboutView = () =>
  import('./components/views/AboutView').then((m) => ({ default: m.AboutView }));

const SyllabusSidebar = lazy(loadSyllabusSidebar);
const LessonView = lazy(loadLessonView);
const DesmosGrapher = lazy(loadDesmosGrapher);
const PracticeScratchpadTab = lazy(loadPracticeScratchpadTab);
const ChaptersView = lazy(loadChaptersView);
const CustomFormulaView = lazy(loadCustomFormulaView);
const AboutView = lazy(loadAboutView);

const ViewLoadingFallback: React.FC<{ label?: string }> = ({
  label = 'Memuat ruang kerja...',
}) => (
  <div className="flex-1 min-h-[320px] flex items-center justify-center p-8 text-xs font-mono text-[#6B7280] dark:text-[#94A3B8]">
    <div className="flex items-center gap-2.5">
      <span className="w-2 h-2 rounded-full bg-[#E05A47] animate-pulse" />
      <span>{label}</span>
    </div>
  </div>
);

const STORAGE_KEYS = {
  completed: 'calc_monograph_completed_v1',
  scores: 'calc_monograph_scores_v1',
  activeSection: 'calc_monograph_active_v1',
  theme: 'calclab_theme_v2',
};

type AppPage = 'home' | 'chapters' | 'sim' | 'custom' | 'about';
type RightPaneTab = 'graph' | 'practice';
type MobileSimPane = 'reading' | 'graph' | 'practice';

const NAV_ITEMS: Array<{ id: AppPage; label: string }> = [
  { id: 'home', label: 'Beranda' },
  { id: 'chapters', label: 'Bab Kalkulus' },
  { id: 'sim', label: 'Ruang Simulasi' },
  { id: 'custom', label: 'Rumus Kustom' },
  { id: 'about', label: 'Tentang' },
];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Default to crisp Light Studio theme; user can toggle Dark Studio cleanly across all panes
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = loadJson<'light' | 'dark'>(STORAGE_KEYS.theme, 'light');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [activeSectionId, setActiveSectionId] = useState<string>(() => {
    const saved = loadJson<string>(STORAGE_KEYS.activeSection, '1.1');
    return getSectionById(saved).id;
  });

  const [completedList, setCompletedList] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.completed, [])
  );

  const [scores, setScores] = useState<Record<string, QuizScoreRecord>>(() =>
    loadJson<Record<string, QuizScoreRecord>>(STORAGE_KEYS.scores, {})
  );

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rightTab, setRightTab] = useState<RightPaneTab>('graph');
  const [mobileSimPane, setMobileSimPane] = useState<MobileSimPane>('reading');
  const [customInitialPreset, setCustomInitialPreset] = useState<
    GraphPresetSpec | undefined
  >(undefined);

  const activeSection = useMemo(
    () => getSectionById(activeSectionId),
    [activeSectionId]
  );
  const activeChapter = useMemo(
    () => getChapterById(activeSection.chapterId),
    [activeSection.chapterId]
  );
  const { prev: prevSection, next: nextSection } = useMemo(
    () => getAdjacentSections(activeSection.id),
    [activeSection.id]
  );

  const [graphPreset, setGraphPreset] = useState<GraphPresetSpec>(
    activeSection.defaultGraph
  );
  const [presetVersion, setPresetVersion] = useState(0);
  const [autoPlaySignal, setAutoPlaySignal] = useState(0);

  const completedIds = useMemo(() => new Set(completedList), [completedList]);
  const progressPct = Math.round((completedIds.size / TOTAL_SECTIONS) * 100);
  const activeScore = scores[activeSection.id];

  // Sync unified .dark class on <html> and persist preference
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.activeSection,
        JSON.stringify(activeSectionId)
      );
    } catch {
      // ignore
    }
  }, [activeSectionId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.completed,
        JSON.stringify(completedList)
      );
    } catch {
      // ignore
    }
  }, [completedList]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.scores, JSON.stringify(scores));
    } catch {
      // ignore
    }
  }, [scores]);

  // Keyboard shortcut Cmd/Ctrl + K to toggle Syllabus Drawer, Esc to close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSidebarOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (sidebarOpen) setSidebarOpen(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen, mobileMenuOpen]);

  // Sync browser tab title per active view/section
  useEffect(() => {
    if (activePage === 'home') {
      document.title = 'CALCLAB — Laboratorium Simulasi Kalkulus Interaktif';
    } else if (activePage === 'chapters') {
      document.title = 'Bab Kalkulus (Bab 1–4) — CALCLAB';
    } else if (activePage === 'custom') {
      document.title = 'Rumus Kustom & Grafik 60fps — CALCLAB';
    } else if (activePage === 'about') {
      document.title = 'Tentang — CALCLAB';
    } else {
      const codePrefix = activeSection.code !== 'R&P' ? `${activeSection.code} ` : '';
      document.title = `${codePrefix}${activeSection.titleId} — CALCLAB`;
    }
  }, [activePage, activeSection.code, activeSection.titleId]);

  const prefetchSimulation = useCallback(() => {
    void loadLessonView();
    void loadDesmosGrapher();
  }, []);

  const navigateToPage = useCallback((page: AppPage) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectSection = useCallback(
    (sectionId: string, customPreset?: GraphPresetSpec) => {
      const target = getSectionById(sectionId);
      setActiveSectionId(target.id);
      setGraphPreset(customPreset ?? target.defaultGraph);
      setPresetVersion((v) => v + 1);
      setActivePage('sim');
      setRightTab('graph');
      setMobileSimPane(customPreset ? 'graph' : 'reading');
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleToggleComplete = useCallback((sectionId: string) => {
    setCompletedList((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  }, []);

  const handleScoreUpdate = useCallback(
    (sectionId: string, record: QuizScoreRecord) => {
      setScores((prev) => {
        const existing = prev[sectionId];
        return {
          ...prev,
          [sectionId]: {
            ...record,
            bestCorrect: Math.max(existing?.bestCorrect ?? 0, record.correct),
          },
        };
      });
    },
    []
  );

  const handleResetProgress = useCallback(() => {
    setCompletedList([]);
    setScores({});
  }, []);

  const handleLoadGraphPreset = useCallback(
    (preset: GraphPresetSpec, autoPlay = false) => {
      setGraphPreset(preset);
      setPresetVersion((v) => v + 1);
      if (autoPlay) {
        setAutoPlaySignal((s) => s + 1);
      }
      setRightTab('graph');
      setMobileSimPane('graph');
    },
    []
  );

  const handleOpenPracticeTab = useCallback(() => {
    setRightTab('practice');
    setMobileSimPane('practice');
  }, []);

  const handleOpenCustomFormula = useCallback((preset?: GraphPresetSpec) => {
    if (preset) setCustomInitialPreset(preset);
    setActivePage('custom');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF9] dark:bg-[#0B0D12] text-[#111827] dark:text-[#F8FAFC] transition-colors">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-[60px] bg-white/95 dark:bg-[#11151E]/95 backdrop-blur-md border-b border-[#E5E7EB] dark:border-[#1E2430]">
        <div className="max-w-[1440px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateToPage('home')}
            className="font-sans text-[17px] font-bold tracking-[0.14em] text-[#18181B] dark:text-[#F3F4F6] hover:text-[#E05A47] dark:hover:text-[#F06A57] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            CALCLAB
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToPage(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[#18181B] dark:text-[#F3F4F6]'
                      : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F3F4F6]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#E05A47] dark:bg-[#F06A57]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + Primary CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              title={
                theme === 'light'
                  ? 'Aktifkan Mode Gelap'
                  : 'Aktifkan Mode Terang'
              }
              aria-label={
                theme === 'light'
                  ? 'Aktifkan Mode Gelap'
                  : 'Aktifkan Mode Terang'
              }
              className="p-2 rounded-lg border border-[#E5E7EB] dark:border-[#1E2430] bg-[#FAFAF9] dark:bg-[#0B0D12] text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onMouseEnter={prefetchSimulation}
              onFocus={prefetchSimulation}
              onClick={() => navigateToPage('sim')}
              className="px-4 py-2 rounded-lg bg-[#E05A47] hover:bg-[#C94836] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mulai Simulasi
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Buka menu navigasi"
              className="md:hidden p-2 rounded-lg border border-[#E5E7EB] dark:border-[#2D3340] bg-white dark:bg-[#0E1116] text-[#18181B] dark:text-[#F3F4F6] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav (< md only) */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-[#151921] border-b border-[#E5E7EB] dark:border-[#272C36] px-5 py-3 space-y-1 shadow-md">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToPage(item.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  activePage === item.id
                    ? 'bg-[#E05A47]/10 text-[#E05A47] dark:text-[#F06A57]'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#1E2430]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Collapsible Syllabus Drawer (lazy-mounted only when opened) */}
      {sidebarOpen && (
        <Suspense fallback={null}>
          <SyllabusSidebar
            activeSectionId={activeSection.id}
            completedIds={completedIds}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            onSelectSection={(id) => handleSelectSection(id)}
            onResetProgress={handleResetProgress}
          />
        </Suspense>
      )}

      {/* Active Page Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {activePage === 'home' && (
          <HomeView
            completedIds={completedIds}
            onStartSimulation={() => navigateToPage('sim')}
            onOpenCustomFormula={handleOpenCustomFormula}
            onOpenChapterSection={(secId, preset) =>
              handleSelectSection(secId, preset)
            }
            onOpenSyllabus={() => navigateToPage('chapters')}
          />
        )}

        {activePage === 'chapters' && (
          <Suspense fallback={<ViewLoadingFallback label="Memuat silabus Bab 1–4..." />}>
            <ChaptersView
              activeSectionId={activeSection.id}
              completedIds={completedIds}
              onSelectSection={(id) => handleSelectSection(id)}
              onToggleComplete={handleToggleComplete}
              onResetProgress={handleResetProgress}
            />
          </Suspense>
        )}

        {activePage === 'custom' && (
          <Suspense fallback={<ViewLoadingFallback label="Memuat laboratorium rumus kustom..." />}>
            <CustomFormulaView
              initialPreset={customInitialPreset}
              onJumpToChapter={(secId, preset) =>
                handleSelectSection(secId, preset)
              }
            />
          </Suspense>
        )}

        {activePage === 'about' && (
          <Suspense fallback={<ViewLoadingFallback label="Memuat informasi..." />}>
            <AboutView
              onStartSimulation={() => navigateToPage('sim')}
              onOpenCustomFormula={() => handleOpenCustomFormula()}
              onOpenChapters={() => navigateToPage('chapters')}
            />
          </Suspense>
        )}

        {activePage === 'sim' && (
          <div className="flex-1 flex flex-col min-w-0">
            {/* Compact Workspace Sub-bar inside Ruang Simulasi */}
            <div className="bg-[#FAFAF9] dark:bg-[#11151E] border-b border-[#E5E7EB] dark:border-[#1E2430] px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#1E2430] bg-white dark:bg-[#0B0D12] text-xs font-medium text-[#111827] dark:text-[#F8FAFC] hover:border-[#E05A47] dark:hover:border-[#F06A57] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <PanelLeft className="w-3.5 h-3.5 text-[#4B5563] dark:text-[#94A3B8]" />
                  <span>Silabus Bab 1–4</span>
                  <kbd className="hidden sm:inline-block ml-1 px-1 rounded text-[10px] font-mono text-[#6B7280] dark:text-[#94A3B8] border border-[#E5E7EB] dark:border-[#1E2430]">
                    ⌘K
                  </kbd>
                </button>

                <span className="hidden sm:inline text-xs font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA] truncate">
                  Bab {activeChapter.number} · {activeSection.code}{' '}
                  {activeSection.titleEn} · hal. {activeSection.page}
                </span>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 text-[11.5px] font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                <span>
                  {completedIds.size}/{TOTAL_SECTIONS} selesai
                </span>
                <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  {progressPct}%
                </span>
              </div>
            </div>

            {/* Mobile Sim Pane Switcher (< lg only) */}
            <div className="lg:hidden flex border-b border-[#E5E7EB] dark:border-[#272C36] bg-white dark:bg-[#151921]">
              <button
                type="button"
                onClick={() => setMobileSimPane('reading')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
                  mobileSimPane === 'reading'
                    ? 'border-[#E05A47] text-[#E05A47] dark:border-[#F06A57] dark:text-[#F06A57]'
                    : 'border-transparent text-[#52525B] dark:text-[#A1A1AA]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Materi
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileSimPane('graph');
                  setRightTab('graph');
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
                  mobileSimPane === 'graph'
                    ? 'border-[#E05A47] text-[#E05A47] dark:border-[#F06A57] dark:text-[#F06A57]'
                    : 'border-transparent text-[#52525B] dark:text-[#A1A1AA]'
                }`}
              >
                <LineChart className="w-3.5 h-3.5" />
                Simulasi Grafik
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileSimPane('practice');
                  setRightTab('practice');
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
                  mobileSimPane === 'practice'
                    ? 'border-[#E05A47] text-[#E05A47] dark:border-[#F06A57] dark:text-[#F06A57]'
                    : 'border-transparent text-[#52525B] dark:text-[#A1A1AA]'
                }`}
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                Latihan
              </button>
            </div>

            {/* Unified Split-Screen Workbench: 40% Editorial Left / 60% Full-Height 60fps Animation Stage Right */}
            <div className="flex-1 flex flex-col lg:flex-row min-w-0">
              <main
                className={`w-full lg:w-[40%] min-w-0 bg-[#FAFAF9] dark:bg-[#0B0D12] lg:border-r border-[#E5E7EB] dark:border-[#1E2430] ${
                  mobileSimPane === 'reading' ? 'block' : 'hidden lg:block'
                }`}
              >
                <Suspense fallback={<ViewLoadingFallback label="Memuat materi pelajaran..." />}>
                  <LessonView
                    chapter={activeChapter}
                    section={activeSection}
                    isCompleted={completedIds.has(activeSection.id)}
                    onToggleComplete={handleToggleComplete}
                    prevSection={prevSection}
                    nextSection={nextSection}
                    onNavigate={(id) => handleSelectSection(id)}
                    onLoadGraphPreset={handleLoadGraphPreset}
                    onOpenPracticeTab={handleOpenPracticeTab}
                  />
                </Suspense>
              </main>

              <section
                aria-label="Studio Simulasi Grafik dan Latihan"
                className={`w-full lg:w-[60%] min-w-0 lg:sticky lg:top-[60px] lg:h-[calc(100vh-60px)] flex-col bg-[#FAFAF9] dark:bg-[#0B0D12] ${
                  mobileSimPane === 'reading'
                    ? 'hidden lg:flex'
                    : 'flex h-[calc(100vh-146px)] lg:h-[calc(100vh-60px)]'
                }`}
              >
                {/* Desktop Studio Tab Bar */}
                <div className="hidden lg:flex items-center justify-between px-4 h-[44px] border-b border-[#E5E7EB] dark:border-[#1E2430] bg-white dark:bg-[#11151E] shrink-0">
                  <div className="flex items-center h-full gap-1">
                    <button
                      type="button"
                      onClick={() => setRightTab('graph')}
                      className={`h-full inline-flex items-center gap-1.5 px-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                        rightTab === 'graph'
                          ? 'border-[#E05A47] dark:border-[#F06A57] text-[#111827] dark:text-[#F8FAFC]'
                          : 'border-transparent text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
                      }`}
                    >
                      <LineChart className="w-3.5 h-3.5" />
                      Simulasi Grafik 60fps
                    </button>

                    <button
                      type="button"
                      onClick={() => setRightTab('practice')}
                      className={`h-full inline-flex items-center gap-1.5 px-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                        rightTab === 'practice'
                          ? 'border-[#E05A47] dark:border-[#F06A57] text-[#111827] dark:text-[#F8FAFC]'
                          : 'border-transparent text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
                      }`}
                    >
                      <BookOpenCheck className="w-3.5 h-3.5" />
                      Latihan &amp; Coret-Coretan
                      {activeScore && activeScore.answered > 0 && (
                        <span className="ml-1 font-mono tabular-nums text-[11px] text-[#059669] dark:text-[#34D399]">
                          {activeScore.bestCorrect}/{activeScore.total}
                        </span>
                      )}
                    </button>
                  </div>

                  <span className="text-[11px] font-mono text-[#6B7280] dark:text-[#94A3B8] truncate max-w-[230px]">
                    {activeSection.code} · {activeSection.titleId}
                  </span>
                </div>

                {/* Studio Body */}
                <div className="flex-1 min-h-0 relative overflow-hidden">
                  <div
                    className={`h-full w-full flex-col ${
                      rightTab === 'graph' ? 'flex' : 'hidden'
                    }`}
                  >
                    <Suspense fallback={<ViewLoadingFallback label="Menyiapkan mesin grafik 60fps..." />}>
                      <DesmosGrapher
                        activePreset={graphPreset}
                        presetVersion={presetVersion}
                        defaultChapterTool={activeSection.chapterId}
                        autoPlaySignal={autoPlaySignal}
                      />
                    </Suspense>
                  </div>

                  {rightTab === 'practice' && (
                    <div className="h-full w-full flex flex-col">
                      <Suspense fallback={<ViewLoadingFallback label="Memuat latihan soal..." />}>
                        <PracticeScratchpadTab
                          section={activeSection}
                          savedScore={activeScore}
                          onScoreUpdate={handleScoreUpdate}
                          onSendToGraph={handleLoadGraphPreset}
                        />
                      </Suspense>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        )}
      </div>

      {/* Quiet Footer on non-sticky reading pages */}
      {activePage !== 'sim' && (
        <footer className="border-t border-[#E5E7EB] dark:border-[#1E2430] bg-[#FAFAF9] dark:bg-[#0B0D12]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#71717A] dark:text-[#9CA3AF]">
            <span className="font-mono">
              CALCLAB · Laboratorium Simulasi Kalkulus Bab 1–4 (hal. 55–274)
            </span>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => navigateToPage('chapters')}
                className="hover:text-[#18181B] dark:hover:text-[#F3F4F6] transition-colors cursor-pointer"
              >
                Bab Kalkulus
              </button>
              <button
                type="button"
                onClick={() => navigateToPage('custom')}
                className="hover:text-[#18181B] dark:hover:text-[#F3F4F6] transition-colors cursor-pointer"
              >
                Rumus Kustom
              </button>
              <button
                type="button"
                onClick={() => navigateToPage('about')}
                className="hover:text-[#18181B] dark:hover:text-[#F3F4F6] transition-colors cursor-pointer"
              >
                Tentang
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
