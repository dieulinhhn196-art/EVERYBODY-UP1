/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VocabularyItem {
  id: string;
  word: string;
  vietnamese: string;
  emoji: string; // High-quality expressive emoji
  sentence: string;
  sentenceVietnamese: string;
  phonetic?: string;
  meaning_vi?: string;
  image?: string;
  audio?: string;
}

export type TopicId =
  | 'unit1'
  | 'unit2'
  | 'unit3'
  | 'unit4'
  | 'unit5'
  | 'unit6'
  | 'unit7'
  | 'unit8';

export interface Topic {
  id: TopicId;
  name: string;
  nameVietnamese: string;
  icon: string; // Emoji representing the topic
  color: string; // Pastel tailwind background color e.g., 'bg-sky-100 border-sky-200 text-sky-700'
  accentColor: string; // Active buttons highlight
  badgeAccent: string; // Badge badge colors
  vocab: VocabularyItem[];
}

export interface UserProgress {
  topicProgress: Record<TopicId, {
    completed: boolean;
    starsEarned: number;
    highestScore: number;
    wordsMastered: string[]; // List of vocabulary ids mastered
  }>;
  totalStars: number;
  unlockedBadges: string[];
  lastStudyDate: string;
  streakDays: number;
  timeSpentMinutes: number;
  correctAnswersCount: number;
  incorrectAnswersCount: number;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string; // Emoji badge representation
  unlockedAtStars: number;
  accent: string;
}

export type AppScreen =
  | 'splash'
  | 'home'
  | 'topic-selection'
  | 'learn'
  | 'practice-menu'
  | 'practice'
  | 'quiz'
  | 'achievements';

export type ExerciseType =
  | 'choose-picture'
  | 'listen-choose'
  | 'match-word'
  | 'missing-letters'
  | 'flashcard'
  | 'drag-and-drop'
  | 'memory-cards'
  | 'bingo'
  | 'word-puzzle'
  | 'vocab-race';
