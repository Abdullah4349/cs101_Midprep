import React, {useEffect, useMemo, useState} from 'react';
import {CheckCircle2, Clock, Flag, RotateCcw, XCircle} from 'lucide-react';
import {ALL_MCQS} from '../data/mcqs';
import {CS101_UNITS, MODULE_TITLE_MAP} from '../data/modules';
import {MCQ, MockExamSession, UnitId} from '../types/study';

interface MockExamViewProps {
  onSaveSession: (session: MockExamSession) => void;
  onRecordAnswer: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function pickRandomQuestions(count: number, unitScope: UnitId | 'all'): MCQ[] {
  const pool =
    unitScope === 'all' ? ALL_MCQS : ALL_MCQS.filter((q) => q.unitId === unitScope);
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MockExamView: React.FC<MockExamViewProps> = ({
  onSaveSession,
  onRecordAnswer,
}) => {
  const [phase, setPhase] = useState<'setup' | 'running' | 'results'>('setup');
  const [questionCount, setQuestionCount] = useState<20 | 40 | 60>(40);
  const [unitScope, setUnitScope] = useState<UnitId | 'all'>('all');

  const [examQuestions, setExamQuestions] = useState<MCQ[]>([]);
  const [selections, setSelections] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [remainingSec, setRemainingSec] = useState(0);
  const [totalSecAllowed, setTotalSecAllowed] = useState(0);
  const [reviewWrongOnly, setReviewWrongOnly] = useState(false);

  const startExam = () => {
    const picked = pickRandomQuestions(questionCount, unitScope);
    const seconds = picked.length * 60;
    setExamQuestions(picked);
    setSelections({});
    setFlagged([]);
    setActiveIndex(0);
    setRemainingSec(seconds);
    setTotalSecAllowed(seconds);
    setReviewWrongOnly(false);
    setPhase('running');
  };

  const finishExam = () => {
    let score = 0;
    const unitBreakdown: Record<string, {correct: number; total: number}> = {};

    for (const q of examQuestions) {
      if (!unitBreakdown[q.unitId]) {
        unitBreakdown[q.unitId] = {correct: 0, total: 0};
      }
      unitBreakdown[q.unitId].total += 1;

      const sel = selections[q.id];
      const isCorrect = sel === q.correctIndex;
      if (isCorrect) {
        score += 1;
        unitBreakdown[q.unitId].correct += 1;
      }
      if (typeof sel === 'number') {
        onRecordAnswer(q.id, sel, isCorrect);
      }
    }

    onSaveSession({
      id: `mock-${Date.now()}`,
      date: Date.now(),
      questionCount: examQuestions.length,
      score,
      durationSec: Math.max(1, totalSecAllowed - remainingSec),
      unitBreakdown,
    });

    setPhase('results');
  };

  useEffect(() => {
    if (phase !== 'running') return;
    if (remainingSec <= 0) {
      finishExam();
      return;
    }
    const timer = window.setInterval(() => {
      setRemainingSec((s) => s - 1);
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, remainingSec]);

  const resultSummary = useMemo(() => {
    let correct = 0;
    for (const q of examQuestions) {
      if (selections[q.id] === q.correctIndex) correct += 1;
    }
    const pct = examQuestions.length > 0 ? Math.round((correct / examQuestions.length) * 100) : 0;
    return {correct, total: examQuestions.length, pct};
  }, [examQuestions, selections]);

  if (phase === 'setup') {
    const maxPool =
      unitScope === 'all'
        ? ALL_MCQS.length
        : ALL_MCQS.filter((q) => q.unitId === unitScope).length;

    return (
      <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Timed VU Mock Exam (Modules 1–81)
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Simulate Virtual University computerized objective testing without answer reveals until submission. After finishing, review your score by unit and inspect explanations for every question.
        </p>

        <div className="mt-6 space-y-5">
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Exam Length &amp; Time Limit
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2.5">
              {([20, 40, 60] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  className={`min-h-[52px] rounded-lg border px-3 py-2 text-left transition-colors ${
                    questionCount === cnt
                      ? 'border-sky-600 bg-sky-50 text-sky-900 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-100'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="font-mono text-base font-bold tabular-nums">{cnt} MCQs</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{cnt} minutes</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="exam-unit-scope"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Module Coverage Scope
            </label>
            <select
              id="exam-unit-scope"
              value={unitScope}
              onChange={(e) => setUnitScope(e.target.value as UnitId | 'all')}
              className="mt-2 min-h-[44px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="all">Full Modules 1–81 Exam ({ALL_MCQS.length} MCQs available)</option>
              {CS101_UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.rangeLabel}: {u.title}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              This exam will draw {Math.min(questionCount, maxPool)} randomized questions from {maxPool} verified questions in the selected scope.
            </p>
          </div>

          <button
            type="button"
            onClick={startExam}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 sm:w-auto"
          >
            Start Timed Mock Exam
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'running') {
    const q = examQuestions[activeIndex];
    const answeredCount = Object.keys(selections).length;
    const isFlagged = flagged.includes(q.id);

    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_280px] lg:items-start">
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                Question {activeIndex + 1} / {examQuestions.length}
              </span>
              <span aria-hidden="true">&middot;</span>
              <span>Module {q.module}</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setFlagged((prev) =>
                    prev.includes(q.id) ? prev.filter((id) => id !== q.id) : [...prev, q.id],
                  )
                }
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
                  isFlagged
                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{isFlagged ? 'Flagged' : 'Flag'}</span>
              </button>

              <span
                className={`inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums ${
                  remainingSec < 120
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                <Clock className="h-4 w-4" />
                {formatSeconds(remainingSec)}
              </span>
            </div>
          </div>

          <h3 className="mt-4 text-base leading-relaxed font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
            {q.question}
          </h3>

          <div className="mt-5 grid gap-2.5">
            {q.options.map((opt, idx) => {
              const selected = selections[q.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelections((prev) => ({...prev, [q.id]: idx}))}
                  className={`flex min-h-[48px] w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                    selected
                      ? 'border-sky-600 bg-sky-50 text-sky-950 dark:border-sky-500 dark:bg-sky-950/50 dark:text-sky-100'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-600'
                  }`}
                >
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-current/25 font-mono text-xs font-semibold">
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              className="min-h-[44px] rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Previous
            </button>
            <div className="flex items-center gap-2">
              {activeIndex < examQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => Math.min(examQuestions.length - 1, i + 1))}
                  className="min-h-[44px] rounded-lg bg-sky-600 px-5 py-2 text-sm font-medium text-white hover:bg-sky-700"
                >
                  Next Question
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finishExam}
                  className="min-h-[44px] rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Submit Exam
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Navigator Grid */}
        <aside className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span>Question Navigator</span>
            <span className="font-mono tabular-nums">
              {answeredCount}/{examQuestions.length}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-5 gap-1.5">
            {examQuestions.map((item, idx) => {
              const isCurrent = idx === activeIndex;
              const isAnswered = typeof selections[item.id] === 'number';
              const isItemFlagged = flagged.includes(item.id);

              let btnStyle =
                'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300';
              if (isCurrent) {
                btnStyle = 'border-sky-600 bg-sky-600 text-white';
              } else if (isItemFlagged) {
                btnStyle =
                  'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-600 dark:bg-amber-950/60 dark:text-amber-200';
              } else if (isAnswered) {
                btnStyle =
                  'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200';
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`min-h-[38px] rounded-md border font-mono text-xs font-semibold tabular-nums transition-colors ${btnStyle}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={finishExam}
            className="mt-4 min-h-[44px] w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            Finish &amp; Grade Exam
          </button>
        </aside>
      </div>
    );
  }

  // Results View
  const passed = resultSummary.pct >= 50;
  const visibleReview = reviewWrongOnly
    ? examQuestions.filter((q) => selections[q.id] !== q.correctIndex)
    : examQuestions;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold">
            {passed ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-300">Passed Mock Threshold (50%+)</span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                <span className="text-rose-700 dark:text-rose-300">Needs Further Review (&lt; 50%)</span>
              </>
            )}
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {resultSummary.correct} / {resultSummary.total} ({resultSummary.pct}%)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setReviewWrongOnly((v) => !v)}
            className={`min-h-[44px] rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              reviewWrongOnly
                ? 'border-sky-600 bg-sky-50 text-sky-900 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-100'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {reviewWrongOnly ? 'Showing Wrong Only' : 'Filter Wrong Answers'}
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
          >
            <RotateCcw className="h-4 w-4" />
            <span>New Mock Exam</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {visibleReview.map((q, idx) => {
          const userChoice = selections[q.id];
          const isCorrect = userChoice === q.correctIndex;
          return (
            <article
              key={q.id}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  #{idx + 1} &middot; Module {q.module} &middot; {MODULE_TITLE_MAP[q.module]}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    isCorrect
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Correct</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" />
                      <span>{typeof userChoice === 'number' ? 'Incorrect' : 'Unanswered'}</span>
                    </>
                  )}
                </span>
              </div>

              <h3 className="mt-2 text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-100">
                {q.question}
              </h3>

              <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {typeof userChoice === 'number' && !isCorrect && (
                  <p className="text-rose-700 dark:text-rose-400">
                    Your choice: {OPTION_LETTERS[userChoice]}) {q.options[userChoice]}
                  </p>
                )}
                <p className="font-medium text-emerald-700 dark:text-emerald-400">
                  Correct answer: {OPTION_LETTERS[q.correctIndex]}) {q.options[q.correctIndex]}
                </p>
              </div>

              <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                {q.explanation}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
};
