/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Word {
  term: string;
  phonetic: string;
  meaning: string;
  image: string;
  example: string;
  exampleMeaning: string;
}

export interface DialogueLine {
  id: number;
  character: 'Tom' | 'Ben';
  text: string;
  translation: string;
  avatar: string;
}

export type Stage = 'WARMUP' | 'VOCAB' | 'DIALOGUE' | 'ROLEPLAY' | 'QUIZ' | 'CONGRATS';

export interface LessonProgress {
  currentStage: Stage;
  stars: number;
  completedStages: Stage[];
}

export interface StudentRecord {
  id: string;
  name: string;
  quizScore: number;
  totalQuizQuestions: number;
  roleplayScore: number; // Trung bình điểm phát âm đóng vai (%)
  starsEarned: number;
  timestamp: string; // Ngày giờ hoàn thành bài thi
}

