/**
 * Progression de l'élève, stockée localement sur le téléphone.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Skill } from '@/content/types';
import { newCard, review, toDay, type Card, type Rating } from '@/engine/srs';

export type Attempt = {
  date: string;
  grade: number;
  bySkill: Partial<Record<Skill, number>>;
  mistakes: string[];
};

export type Settings = {
  studentName: string;
  remindersOn: boolean;
  reminderHour: number;
  reminderMinute: number;
  /** Vitesse de la voix (1 = normale). */
  speechRate: number;
};

export type ProgressData = {
  /** leçon → date de première lecture */
  lessonsRead: Record<string, string>;
  /** leçon → meilleure note d'entraînement /20 */
  practice: Record<string, { date: string; best: number }>;
  /** leçon → devoirs rendus */
  homework: Record<string, { date: string; grade: number }>;
  /** contrôle (interrogazione / esame) → tentatives */
  attempts: Record<string, Attempt[]>;
  cards: Record<string, Card>;
  /** jours où l'élève a travaillé */
  studyDays: string[];
  settings: Settings;
};

type Actions = {
  markLessonRead: (lessonId: string, cardIds: string[]) => void;
  recordPractice: (lessonId: string, grade: number) => void;
  recordHomework: (lessonId: string, grade: number) => void;
  recordAttempt: (assessmentId: string, attempt: Omit<Attempt, 'date'>) => void;
  reviewCard: (cardId: string, rating: Rating) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  reset: () => void;
};

export const DEFAULT_SETTINGS: Settings = {
  studentName: '',
  remindersOn: false,
  reminderHour: 18,
  reminderMinute: 0,
  speechRate: 0.9,
};

export const initialProgress: ProgressData = {
  lessonsRead: {},
  practice: {},
  homework: {},
  attempts: {},
  cards: {},
  studyDays: [],
  settings: DEFAULT_SETTINGS,
};

const withStudyDay = (days: string[]) => {
  const today = toDay();
  return days.includes(today) ? days : [...days, today].slice(-400);
};

export const useProgress = create<ProgressData & Actions>()(
  persist(
    (set) => ({
      ...initialProgress,

      markLessonRead: (lessonId, cardIds) =>
        set((s) => {
          if (s.lessonsRead[lessonId]) return s;
          const today = toDay();
          const cards = { ...s.cards };
          for (const id of cardIds) cards[id] ??= newCard(id, today);
          return { lessonsRead: { ...s.lessonsRead, [lessonId]: today }, cards, studyDays: withStudyDay(s.studyDays) };
        }),

      recordPractice: (lessonId, grade) =>
        set((s) => {
          const prev = s.practice[lessonId];
          const best = Math.max(prev?.best ?? 0, grade);
          return {
            practice: { ...s.practice, [lessonId]: { date: prev?.date ?? toDay(), best } },
            studyDays: withStudyDay(s.studyDays),
          };
        }),

      recordHomework: (lessonId, grade) =>
        set((s) => ({
          homework: { ...s.homework, [lessonId]: { date: toDay(), grade } },
          studyDays: withStudyDay(s.studyDays),
        })),

      recordAttempt: (assessmentId, attempt) =>
        set((s) => ({
          attempts: {
            ...s.attempts,
            [assessmentId]: [...(s.attempts[assessmentId] ?? []), { ...attempt, date: toDay() }],
          },
          studyDays: withStudyDay(s.studyDays),
        })),

      reviewCard: (cardId, rating) =>
        set((s) => {
          const card = s.cards[cardId];
          if (!card) return s;
          return {
            cards: { ...s.cards, [cardId]: review(card, rating, toDay()) },
            studyDays: withStudyDay(s.studyDays),
          };
        }),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      reset: () => set({ ...initialProgress, settings: { ...DEFAULT_SETTINGS } }),
    }),
    {
      name: 'classe-italiano-progress',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
