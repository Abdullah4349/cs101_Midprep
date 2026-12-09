import React, {useEffect, useMemo, useState} from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  RotateCcw,
  Search,
  Shuffle,
  SquareStack,
  XCircle,
} from 'lucide-react';
import {ALL_MCQS} from '../data/mcqs';
import {CS101_MODULES, CS101_UNITS, MODULE_TITLE_MAP} from '../data/modules';
import {AnswerRecord, MCQ, UnitId} from '../types/study';

type FocusFilter = 'all' | 'important' | 'past_quiz' | 'calc' | 'bookmarked' | 'missed';
type ViewLayout = 'card' | 'list';

interface PracticeQuizViewProps {
  answers: Record<string, AnswerRecord>;
  bookmarks: string[];
  currentStreak: number;
  bestStreak: number;
  initialUnitFilter?: UnitId | 'all';
  initialFocusFilter?: FocusFilter;
  onRecordAnswer: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onClearAnswer: (questionId: string) => void;
  onToggleBookmark: (questionId: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const PracticeQuizView: React.FC<PracticeQuizViewProps> = ({
  answers,
  bookmarks,
  currentStreak,
  bestStreak,
  initialUnitFilter = 'all',
  initialFocusFilter = 'all',
  onRecordAnswer,
  onClearAnswer,
  onToggleBookmark,
}) => {
  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>(initialUnitFilter);
  const [moduleFilter, setModuleFilter] = useState<number | 'all'>('all');
  const [focusFilter, setFocusFilter] = useState<FocusFilter>(initialFocusFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [layout, setLayout] = useState<ViewLayout>('card');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setUnitFilter(initialUnitFilter);
    setModuleFilter('all');
  }, [initialUnitFilter]);

  useEffect(() => {
    setFocusFilter(initialFocusFilter);
  }, [initialFocusFilter]);

  const availableModules = useMemo(() => {
    if (unitFilter === 'all') return CS101_MODULES;
    return CS101_MODULES.filter((m) => m.unitId === unitFilter);
  }, [unitFilter]);

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = ALL_MCQS.filter((item) => {
      if (unitFilter !== 'all' && item.unitId !== unitFilter) return false;
      if (moduleFilter !== 'all' && item.module !== moduleFilter) return false;
      if (focusFilter === 'important' && item.tag !== 'Important') return false;
      if (focusFilter === 'past_quiz' && item.tag !== 'VU Past Quiz') return false;
      if (focusFilter === 'calc' && !item.isCalculationOrSyntax) return false;
      if (focusFilter === 'bookmarked' && !bookmarks.includes(item.id)) return false;
      if (focusFilter === 'missed') {
        const rec = answers[item.id];
        if (!rec || rec.isCorrect) return false;
      }
      if (q) {
        const modTitle = (MODULE_TITLE_MAP[item.module] ?? '').toLowerCase();
        const hit =
          item.question.toLowerCase().includes(q) ||
          item.explanation.toLowerCase().includes(q) ||
          modTitle.includes(q) ||
          `module ${item.module}`.includes(q) ||
          `m${item.module}` === q;
        if (!hit) return false;
      }
      return true;
    });

    if (shuffleSeed > 0) {
      list = [...list];
      let s = shuffleSeed * 9301 + 49297;
      for (let i = list.length - 1; i > 0; i--) {
        s = (s * 9301 + 49297) % 233280;
        const j = s % (i + 1);
        [list[i], list[j]] = [list[j], list[i]];
      }
    }
    return list;
  }, [unitFilter, moduleFilter, focusFilter, searchQuery, bookmarks, answers, shuffleSeed]);

  useEffect(() => {
    setCurrentIndex(0);
  }, [unitFilter, moduleFilter, focusFilter, searchQuery, shuffleSeed]);

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1));
  const activeQuestion: MCQ | undefined = filteredQuestions[safeIndex];

  const filteredStats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    for (const q of filteredQuestions) {
      const rec = answers[q.id];
      if (rec) {
        attempted += 1;
        if (rec.isCorrect) correct += 1;
      }
    }
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    return {attempted, correct, accuracy, total: filteredQuestions.length};
  }, [filteredQuestions, answers]);

  // Keyboard shortcuts in card mode
  useEffect(() => {
    if (layout !== 'card' || !activeQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      const key = e.key.toLowerCase();
      const idxMap: Record<string, 0 | 1 | 2 | 3> = {
        '1': 0,
        '2': 1,
        '3': 2,
        '4': 3,
        a: 0,
        b: 1,
        c: 2,
        d: 3,
      };
      if (key in idxMap) {
        const chosen = idxMap[key];
        onRecordAnswer(activeQuestion.id, chosen, chosen === activeQuestion.correctIndex);
      } else if (key === 'n' || e.key === 'ArrowRight') {
        setCurrentIndex((prev) => Math.min(filteredQuestions.length - 1, prev + 1));
      } else if (key === 'p' || e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      } else if (key === 'b') {
        onToggleBookmark(activeQuestion.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [layout, activeQuestion, filteredQuestions.length, onRecordAnswer, onToggleBookmark]);

  const renderQuestionCard = (q: MCQ, indexLabel?: string) => {
    const rec = answers[q.id];
    const isAnswered = !!rec;
    const isBookmarked = bookmarks.includes(q.id);
    const modTitle = MODULE_TITLE_MAP[q.module] ?? `Module ${q.module}`;

    return (
      <article
        key={q.id}
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Clean unboxed metadata header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            {indexLabel && (
              <>
                <span className="font-mono font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                  {indexLabel}
                </span>
                <span aria-hidden="true">&middot;</span>
              </>
            )}
            <span className="font-medium text-sky-700 dark:text-sky-400">
              Module {q.module}
            </span>
            <span aria-hidden="true">&middot;</span>
            <span>{modTitle}</span>
            <span aria-hidden="true">&middot;</span>
            <span>{q.tag}</span>
          </div>

          <div className="flex items-center gap-1">
            {isAnswered && (
              <button
                type="button"
                onClick={() => onClearAnswer(q.id)}
                title="Retry this question"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleBookmark(q.id)}
              aria-pressed={isBookmarked}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
                isBookmarked
                  ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              <span>{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>

        <h3 className="mt-4 text-base leading-relaxed font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
          {q.question}
        </h3>

        {/* Options list */}
        <div className="mt-5 grid gap-2.5">
          {q.options.map((opt, idx) => {
            const isSelected = rec?.selectedIndex === idx;
            const isRightOption = q.correctIndex === idx;

            let optionClasses =
              'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-600 dark:hover:bg-sky-950/30';

            if (isAnswered) {
              if (isRightOption) {
                optionClasses =
                  'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-100';
              } else if (isSelected && !isRightOption) {
                optionClasses =
                  'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-600 dark:bg-rose-950/50 dark:text-rose-100';
              } else {
                optionClasses =
                  'border-slate-200 bg-slate-50/60 text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => onRecordAnswer(q.id, idx, idx === q.correctIndex)}
                className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${optionClasses}`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-current/25 font-mono text-xs font-semibold">
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="leading-snug">{opt}</span>
                </div>

                {isAnswered && isRightOption && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Correct</span>
                  </span>
                )}
                {isAnswered && isSelected && !isRightOption && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                    <XCircle className="h-4 w-4" />
                    <span>Incorrect</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation & Example */}
        {isAnswered && (
          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
              {rec.isCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Correct — Explanation</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  <span>
                    Correct Answer: {OPTION_LETTERS[q.correctIndex]} — Explanation
                  </span>
                </>
              )}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {q.explanation}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <strong className="font-semibold text-slate-800 dark:text-slate-200">Example:</strong>{' '}
              {q.example}
            </p>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Instant Score Tracking Bar */}
      <section
        aria-label="Instant score summary"
        className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Filtered Score</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {filteredStats.correct}/{filteredStats.attempted}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Accuracy</p>
          <p className="mt-1 font-mono text-xl font-bold text-sky-700 tabular-nums dark:text-sky-400">
            {filteredStats.accuracy}%
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Answer Streak</p>
          <p className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
            {currentStreak}{' '}
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
              (best {bestStreak})
            </span>
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Questions in Set</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {filteredStats.total}
          </p>
        </div>
      </section>

      {/* Main 2-Zone Layout */}
      <div className="grid gap-6 lg:grid-cols-[290px_1fr] lg:items-start">
        {/* Left Filter Sidebar */}
        <aside className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <label htmlFor="mcq-search" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Search Modules 1–81
            </label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="mcq-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Topic, operator, or M25..."
                className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
              />
            </div>
          </div>

          <div>
            <label htmlFor="unit-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Course Unit (Modules 1–81)
            </label>
            <select
              id="unit-select"
              value={unitFilter}
              onChange={(e) => {
                setUnitFilter(e.target.value as UnitId | 'all');
                setModuleFilter('all');
              }}
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="all">All Units (Modules 1–81)</option>
              {CS101_UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.rangeLabel}: {u.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="module-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Specific Module
            </label>
            <select
              id="module-select"
              value={moduleFilter}
              onChange={(e) =>
                setModuleFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="all">All Modules in Scope</option>
              {availableModules.map((m) => (
                <option key={m.id} value={m.id}>
                  M{m.id}: {m.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Question Focus
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {(
                [
                  {id: 'all', label: 'All MCQs'},
                  {id: 'important', label: 'Important'},
                  {id: 'past_quiz', label: 'VU Past Quiz'},
                  {id: 'calc', label: 'Calc & Syntax'},
                  {id: 'bookmarked', label: `Saved (${bookmarks.length})`},
                  {id: 'missed', label: 'Missed'},
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFocusFilter(tab.id)}
                  className={`min-h-[40px] rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    focusFilter === tab.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setLayout('card')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  layout === 'card'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <SquareStack className="h-3.5 w-3.5" />
                <span>Card</span>
              </button>
              <button
                type="button"
                onClick={() => setLayout('list')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  layout === 'list'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <ListChecks className="h-3.5 w-3.5" />
                <span>All List</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShuffleSeed((s) => (s === 0 ? 1 : s + 1))}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 whitespace-nowrap hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Shuffle</span>
            </button>
          </div>
        </aside>

        {/* Right Interactive Quiz Stage */}
        <div className="space-y-4">
          {filteredQuestions.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                No questions match the selected filters
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Try clearing the search box or switching back to All MCQs.
              </p>
              <button
                type="button"
                onClick={() => {
                  setUnitFilter('all');
                  setModuleFilter('all');
                  setFocusFilter('all');
                  setSearchQuery('');
                  setShuffleSeed(0);
                }}
                className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
              >
                Reset Filters
              </button>
            </div>
          ) : layout === 'card' && activeQuestion ? (
            <>
              {renderQuestionCard(
                activeQuestion,
                `Question ${safeIndex + 1} of ${filteredQuestions.length}`,
              )}

              {/* Prev / Next + Keyboard Legend */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>

                <span className="hidden text-xs text-slate-500 sm:inline dark:text-slate-400">
                  Keys: 1–4 Answer &middot; N Next &middot; P Prev &middot; B Save
                </span>

                <button
                  type="button"
                  disabled={safeIndex >= filteredQuestions.length - 1}
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1))
                  }
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((q, idx) =>
                renderQuestionCard(q, `Q${idx + 1} / ${filteredQuestions.length}`),
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
