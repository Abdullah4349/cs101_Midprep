export type UnitId = 'u1' | 'u2' | 'u3' | 'u4' | 'u5' | 'u6' | 'u7' | 'u8';

export type QuestionTag = 'Important' | 'Objective Bank' | 'VU Past Quiz' | 'Handout Core';

export interface UnitInfo {
  id: UnitId;
  title: string;
  rangeLabel: string;
  minModule: number;
  maxModule: number;
  summary: string;
  examTopics: string[];
}

export interface ModuleInfo {
  id: number; // 1..81
  unitId: UnitId;
  title: string;
  keyTakeaway: string;
}

export interface MCQ {
  id: string;
  module: number; // strictly 1..81
  unitId: UnitId;
  tag: QuestionTag;
  isCalculationOrSyntax?: boolean;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  example: string;
}

export interface AnswerRecord {
  selectedIndex: number;
  isCorrect: boolean;
  updatedAt: number;
}

export interface MockExamSession {
  id: string;
  date: number;
  questionCount: number;
  score: number;
  durationSec: number;
  unitBreakdown: Record<string, { correct: number; total: number }>;
}

export interface StudyProgress {
  answers: Record<string, AnswerRecord>;
  bookmarks: string[];
  mockHistory: MockExamSession[];
  currentStreak: number;
  bestStreak: number;
  theme: 'light' | 'dark';
}

export type AppSection = 'practice' | 'exam' | 'notes' | 'progress';
