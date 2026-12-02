/**
 * Modèle du contenu pédagogique.
 * Le contenu vit dans des fichiers JSON (src/content/a1/*.json) validés par
 * le schéma zod de `schema.ts` : ces types en sont dérivés.
 */
import type { z } from 'zod';

import type {
  ExamSchema,
  ExerciseSchema,
  LessonBlockSchema,
  LessonSchema,
  UnitSchema,
  VerbSchema,
  VocabItemSchema,
} from './schema';

export type Skill = 'grammatica' | 'lessico' | 'ascolto' | 'scrittura';

export const SKILL_LABELS: Record<Skill, string> = {
  grammatica: 'Grammaire',
  lessico: 'Vocabulaire',
  ascolto: 'Compréhension orale',
  scrittura: 'Écrit',
};

export type VocabItem = z.infer<typeof VocabItemSchema>;
export type Verb = z.infer<typeof VerbSchema>;
export type LessonBlock = z.infer<typeof LessonBlockSchema>;
export type Exercise = z.infer<typeof ExerciseSchema>;
export type ExerciseType = Exercise['type'];
export type Lesson = z.infer<typeof LessonSchema>;
export type Unit = z.infer<typeof UnitSchema>;
export type Exam = z.infer<typeof ExamSchema>;

/** Un contrôle : interrogazione de fin d'unité ou esame de trimestre. */
export type Assessment = {
  id: string;
  kind: 'interrogazione' | 'esame';
  title: string;
  exercises: Exercise[];
  /** Unités couvertes (pour la remédiation). */
  unitIds: string[];
};
