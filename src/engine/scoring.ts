/** Notes sur 20, appréciations et moyennes du bulletin. */
import type { Exercise, Skill } from '@/content/types';

import type { Result } from './grading';

export const PASS_MARK = 10;

export type GradedItem = { exercise: Exercise; result: Result };

export type Grade = {
  /** Note sur 20, arrondie au demi-point. */
  grade: number;
  bySkill: Partial<Record<Skill, number>>;
  /** Ids des exercices non réussis (pour la remédiation). */
  mistakes: string[];
};

export const roundHalf = (n: number) => Math.round(n * 2) / 2;

/** Exercices notés dans un contrôle : l'oral auto-évalué n'est pas noté. */
export const isGradable = (ex: Exercise) => ex.type !== 'speak';

export function computeGrade(items: GradedItem[]): Grade {
  const graded = items.filter((i) => isGradable(i.exercise));
  let got = 0;
  let total = 0;
  const skills: Partial<Record<Skill, { got: number; total: number }>> = {};

  for (const { exercise, result } of graded) {
    const pts = exercise.points ?? 1;
    got += result.score * pts;
    total += pts;
    const s = (skills[exercise.skill] ??= { got: 0, total: 0 });
    s.got += result.score * pts;
    s.total += pts;
  }

  const bySkill: Grade['bySkill'] = {};
  for (const [skill, s] of Object.entries(skills) as [Skill, { got: number; total: number }][]) {
    bySkill[skill] = roundHalf((s.got / s.total) * 20);
  }

  return {
    grade: total ? roundHalf((got / total) * 20) : 0,
    bySkill,
    mistakes: graded.filter((i) => i.result.score < 1).map((i) => i.exercise.id),
  };
}

export function appreciation(grade: number): { label: string; comment: string } {
  if (grade >= 18) return { label: 'Eccellente!', comment: 'Travail remarquable, complimenti !' };
  if (grade >= 16) return { label: 'Ottimo!', comment: 'Très bon travail, continue comme ça.' };
  if (grade >= 14) return { label: 'Molto bene', comment: 'Bon travail, quelques détails à revoir.' };
  if (grade >= 12) return { label: 'Bene', comment: 'Les bases sont là, révise tes erreurs.' };
  if (grade >= PASS_MARK) return { label: 'Sufficiente', comment: 'Validé de justesse : revois la fiche de révision.' };
  return { label: 'Da rivedere', comment: 'Pas encore validé. Revois la leçon et retente ta chance !' };
}

export function average(grades: number[]): number | null {
  if (!grades.length) return null;
  return roundHalf(grades.reduce((a, b) => a + b, 0) / grades.length);
}

export function formatGrade(n: number | null | undefined): string {
  if (n == null) return '—';
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ',');
}
