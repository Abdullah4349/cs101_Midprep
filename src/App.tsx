import {useState} from 'react';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Clock,
  Moon,
  Smartphone,
  Sun,
} from 'lucide-react';
import {MockExamView} from './components/MockExamView';
import {NotesAndLabView} from './components/NotesAndLabView';
import {PracticeQuizView} from './components/PracticeQuizView';
import {ProgressView} from './components/ProgressView';
import {AndroidAppModal, OfflineIndicator} from './components/PWAInstallModal';
import {TOTAL_MCQ_COUNT} from './data/mcqs';
import {useStudyStore} from './hooks/useStudyStore';
import {AppSection, UnitId} from './types/study';

export default function App() {
  const {
    progress,
    recordAnswer,
    clearAnswer,
    toggleBookmark,
    saveMockSession,
    toggleTheme,
    resetProgress,
  } = useStudyStore();

  const [activeTab, setActiveTab] = useState<AppSection>('practice');
  const [practiceUnit, setPracticeUnit] = useState<UnitId | 'all'>('all');
  const [practiceFocus, setPracticeFocus] = useState<
    'all' | 'important' | 'past_quiz' | 'calc' | 'bookmarked' | 'missed'
  >('all');
  const [apkModalOpen, setApkModalOpen] = useState(false);

  const handlePracticeUnit = (unitId: UnitId) => {
    setPracticeUnit(unitId);
    setPracticeFocus('all');
    setActiveTab('practice');
  };

  const handleReviewMissed = () => {
    setPracticeUnit('all');
    setPracticeFocus('missed');
    setActiveTab('practice');
  };

  const navItems: Array<{id: AppSection; label: string; icon: typeof ClipboardCheck}> = [
    {id: 'practice', label: 'Practice', icon: ClipboardCheck},
    {id: 'exam', label: 'Mock Exam', icon: Clock},
    {id: 'notes', label: 'Notes & Lab', icon: BookOpen},
    {id: 'progress', label: 'Progress', icon: BarChart3},
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* 3-Zone Top Bar Contract */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('practice')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-100"
          >
            CS101 Prep
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-sky-700 dark:text-sky-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute right-0 bottom-0 left-0 h-0.5 bg-sky-600 dark:bg-sky-400" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setApkModalOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-sky-700"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Android APK</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-20 sm:px-6 md:pb-12">
        {/* Workspace Title & Utility Row (outside Header) */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Virtual University of Pakistan &middot; Modules 1–81 Scope
            </p>
            <h1
              style={{textWrap: 'balance'}}
              className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100"
            >
              Introduction to Computing Practice Studio
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {TOTAL_MCQ_COUNT} verified exam questions across all 81 modules with instant scoring, explanations, mock tests, and offline study tools.
            </p>
          </div>

          <div className="no-print flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={progress.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {progress.theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Active Workspace Section */}
        {activeTab === 'practice' && (
          <PracticeQuizView
            answers={progress.answers}
            bookmarks={progress.bookmarks}
            currentStreak={progress.currentStreak}
            bestStreak={progress.bestStreak}
            initialUnitFilter={practiceUnit}
            initialFocusFilter={practiceFocus}
            onRecordAnswer={recordAnswer}
            onClearAnswer={clearAnswer}
            onToggleBookmark={toggleBookmark}
          />
        )}

        {activeTab === 'exam' && (
          <MockExamView onSaveSession={saveMockSession} onRecordAnswer={recordAnswer} />
        )}

        {activeTab === 'notes' && <NotesAndLabView onPracticeUnit={handlePracticeUnit} />}

        {activeTab === 'progress' && (
          <ProgressView
            answers={progress.answers}
            bookmarks={progress.bookmarks}
            mockHistory={progress.mockHistory}
            bestStreak={progress.bestStreak}
            onPracticeUnit={handlePracticeUnit}
            onReviewMissed={handleReviewMissed}
            onResetProgress={resetProgress}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Navigation (h-14 keeps top+bottom sticky <= 14% viewport height) */}
      <nav
        aria-label="Mobile navigation"
        className="no-print fixed right-0 bottom-0 left-0 z-30 grid h-14 grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-900/95"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'text-sky-700 dark:text-sky-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator />
      <AndroidAppModal isOpen={apkModalOpen} onClose={() => setApkModalOpen(false)} />
    </div>
  );
}
