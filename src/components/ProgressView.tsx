import React, {useMemo, useState} from 'react';
import {Printer, RotateCcw} from 'lucide-react';
import {ALL_MCQS} from '../data/mcqs';
import {CS101_MODULES, CS101_UNITS} from '../data/modules';
import {AnswerRecord, MockExamSession, UnitId} from '../types/study';

interface ProgressViewProps {
  answers: Record<string, AnswerRecord>;
  bookmarks: string[];
  mockHistory: MockExamSession[];
  bestStreak: number;
  onPracticeUnit: (unitId: UnitId) => void;
  onReviewMissed: () => void;
  onResetProgress: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  answers,
  bookmarks,
  mockHistory,
  bestStreak,
  onPracticeUnit,
  onReviewMissed,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const summary = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    let missed = 0;
    for (const q of ALL_MCQS) {
      const rec = answers[q.id];
      if (rec) {
        attempted += 1;
        if (rec.isCorrect) correct += 1;
        else missed += 1;
      }
    }
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const coverage = Math.round((attempted / ALL_MCQS.length) * 100);
    return {attempted, correct, missed, accuracy, coverage};
  }, [answers]);

  const unitStats = useMemo(() => {
    return CS101_UNITS.map((unit) => {
      const unitQs = ALL_MCQS.filter((q) => q.unitId === unit.id);
      let attempted = 0;
      let correct = 0;
      for (const q of unitQs) {
        const rec = answers[q.id];
        if (rec) {
          attempted += 1;
          if (rec.isCorrect) correct += 1;
        }
      }
      return {
        unit,
        total: unitQs.length,
        attempted,
        correct,
        accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
      };
    });
  }, [answers]);

  const moduleStatsMap = useMemo(() => {
    const map: Record<number, {total: number; attempted: number; correct: number}> = {};
    for (const m of CS101_MODULES) {
      map[m.id] = {total: 0, attempted: 0, correct: 0};
    }
    for (const q of ALL_MCQS) {
      const entry = map[q.module];
      if (!entry) continue;
      entry.total += 1;
      const rec = answers[q.id];
      if (rec) {
        entry.attempted += 1;
        if (rec.isCorrect) entry.correct += 1;
      }
    }
    return map;
  }, [answers]);

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Bank Coverage</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {summary.coverage}%
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {summary.attempted} of {ALL_MCQS.length} MCQs
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Overall Accuracy</p>
          <p className="mt-1 font-mono text-2xl font-bold text-sky-700 tabular-nums dark:text-sky-400">
            {summary.accuracy}%
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {summary.correct} correct
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Saved / Missed</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {bookmarks.length} / {summary.missed}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Best streak: {bestStreak}
          </p>
        </div>
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Quick Actions</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {summary.missed > 0 && (
              <button
                type="button"
                onClick={onReviewMissed}
                className="min-h-[38px] rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-700"
              >
                Retry {summary.missed} Missed
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Sheet</span>
            </button>
          </div>
        </div>
      </section>

      {/* Unit Mastery Table */}
      <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Mastery by Course Unit (Modules 1–81)
        </h2>
        <table className="mt-4 w-full min-w-[560px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <th className="py-2.5 pr-4 font-semibold">Unit</th>
              <th className="py-2.5 pr-4 font-semibold">Progress</th>
              <th className="py-2.5 pr-4 font-semibold">Accuracy</th>
              <th className="py-2.5 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {unitStats.map((row) => (
              <tr key={row.unit.id}>
                <td className="py-3 pr-4">
                  <div className="font-medium text-slate-900 dark:text-slate-100">
                    {row.unit.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {row.unit.rangeLabel}
                  </div>
                </td>
                <td className="py-3 pr-4 font-mono text-xs text-slate-700 tabular-nums dark:text-slate-300">
                  {row.attempted}/{row.total} attempted
                </td>
                <td className="py-3 pr-4 font-mono text-xs font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {row.attempted > 0 ? `${row.accuracy}%` : '—'}
                </td>
                <td className="py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onPracticeUnit(row.unit.id)}
                    className="min-h-[36px] rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-sky-700 hover:bg-sky-50 dark:border-slate-700 dark:text-sky-400 dark:hover:bg-sky-950/40"
                  >
                    Practice
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Module 1-81 Compact Mastery Grid */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Modules 1–81 Coverage Grid
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Green: 100% mastered &middot; Sky: in progress &middot; Neutral: unattempted
          </span>
        </div>

        <div className="mt-4 grid grid-cols-9 gap-1.5 sm:grid-cols-14 md:grid-cols-16">
          {CS101_MODULES.map((m) => {
            const st = moduleStatsMap[m.id];
            let style =
              'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400';
            if (st && st.attempted > 0 && st.correct === st.total) {
              style =
                'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200';
            } else if (st && st.attempted > 0) {
              style =
                'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950/70 dark:text-sky-200';
            }
            return (
              <div
                key={m.id}
                title={`M${m.id}: ${m.title} (${st?.correct ?? 0}/${st?.total ?? 0})`}
                className={`flex h-9 items-center justify-center rounded border font-mono text-xs font-medium tabular-nums ${style}`}
              >
                {m.id}
              </div>
            );
          })}
        </div>
      </section>

      {/* Mock History & Reset */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Mock Exam History ({mockHistory.length})
          </h2>
          {mockHistory.length === 0 ? (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Complete a timed Mock Exam to track score progression over time.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600 tabular-nums dark:text-slate-300">
              {mockHistory.slice(0, 5).map((h) => (
                <span key={h.id}>
                  {new Date(h.date).toLocaleDateString()} &middot;{' '}
                  <strong>
                    {h.score}/{h.questionCount}
                  </strong>{' '}
                  ({Math.round((h.score / h.questionCount) * 100)}%)
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="no-print shrink-0">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Saved Progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="min-h-[40px] rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
