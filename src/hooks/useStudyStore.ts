import {useCallback, useEffect, useState} from 'react';
import {MockExamSession, StudyProgress} from '../types/study';

const STORAGE_KEY = 'cs101_m1_81_progress_v1';

const DEFAULT_PROGRESS: StudyProgress = {
  answers: {},
  bookmarks: [],
  mockHistory: [],
  currentStreak: 0,
  bestStreak: 0,
  theme: 'light',
};

function loadInitialProgress(): StudyProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    return {
      answers: parsed.answers ?? {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
      currentStreak: typeof parsed.currentStreak === 'number' ? parsed.currentStreak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useStudyStore() {
  const [progress, setProgress] = useState<StudyProgress>(loadInitialProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', progress.theme === 'dark');
  }, [progress.theme]);

  const recordAnswer = useCallback((questionId: string, selectedIndex: number, isCorrect: boolean) => {
    setProgress((prev) => {
      const nextStreak = isCorrect ? prev.currentStreak + 1 : 0;
      const nextBest = Math.max(prev.bestStreak, nextStreak);
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [questionId]: {
            selectedIndex,
            isCorrect,
            updatedAt: Date.now(),
          },
        },
        currentStreak: nextStreak,
        bestStreak: nextBest,
      };
    });
  }, []);

  const clearAnswer = useCallback((questionId: string) => {
    setProgress((prev) => {
      const nextAnswers = {...prev.answers};
      delete nextAnswers[questionId];
      return {
        ...prev,
        answers: nextAnswers,
      };
    });
  }, []);

  const toggleBookmark = useCallback((questionId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarks.includes(questionId);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== questionId)
          : [...prev.bookmarks, questionId],
      };
    });
  }, []);

  const saveMockSession = useCallback((session: MockExamSession) => {
    setProgress((prev) => ({
      ...prev,
      mockHistory: [session, ...prev.mockHistory].slice(0, 20),
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      theme: prev.theme,
    }));
  }, []);

  return {
    progress,
    recordAnswer,
    clearAnswer,
    toggleBookmark,
    saveMockSession,
    toggleTheme,
    resetProgress,
  };
}
