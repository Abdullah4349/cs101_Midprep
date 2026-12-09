import {MCQ} from '../types/study';
import {MCQS_PART_1} from './mcqsPart1';
import {MCQS_PART_2} from './mcqsPart2';

export const ALL_MCQS: MCQ[] = [...MCQS_PART_1, ...MCQS_PART_2].filter(
  (q) => q.module >= 1 && q.module <= 81,
);

export const TOTAL_MCQ_COUNT = ALL_MCQS.length;
