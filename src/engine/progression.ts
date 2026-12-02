/**
 * Règles de progression « scolaire » : ce qui est débloqué, ce qui est à
 * faire aujourd'hui, la prochaine étape.
 */
import { EXAMS, UNITS, getAssessment, testIdOf } from '@/content';
import type { Exam, Lesson, Unit } from '@/content/types';
import type { ProgressData } from '@/store/progress';

import { PASS_MARK } from './scoring';
import { isDue } from './srs';

type P = Pick<ProgressData, 'lessonsRead' | 'practice' | 'homework' | 'attempts' | 'cards'>;

export function bestGrade(p: P, assessmentId: string): number | null {
  const list = p.attempts[assessmentId];
  if (!list?.length) return null;
  return Math.max(...list.map((a) => a.grade));
}

export function lastAttempt(p: P, assessmentId: string) {
  const list = p.attempts[assessmentId];
  return list?.[list.length - 1];
}

export const isUnitValidated = (p: P, unit: Unit) => (bestGrade(p, testIdOf(unit)) ?? 0) >= PASS_MARK;

export function isUnitUnlocked(p: P, unit: Unit): boolean {
  const idx = UNITS.indexOf(unit);
  return idx <= 0 || isUnitValidated(p, UNITS[idx - 1]);
}

export const isLessonDone = (p: P, lesson: Lesson) => !!p.practice[lesson.id];

export function isLessonUnlocked(p: P, unit: Unit, index: number): boolean {
  if (!isUnitUnlocked(p, unit)) return false;
  return index === 0 || isLessonDone(p, unit.lessons[index - 1]);
}

export const isTestUnlocked = (p: P, unit: Unit) =>
  isUnitUnlocked(p, unit) && unit.lessons.every((l) => isLessonDone(p, l));

export function isExamUnlocked(p: P, exam: Exam): boolean {
  const units = UNITS.filter((u) => u.number >= exam.fromUnit && u.number <= exam.afterUnit);
  return units.length > 0 && units.every((u) => isUnitValidated(p, u));
}

export type UnitStatus = 'locked' | 'current' | 'validated';

export function unitStatus(p: P, unit: Unit): UnitStatus {
  if (isUnitValidated(p, unit)) return 'validated';
  return isUnitUnlocked(p, unit) ? 'current' : 'locked';
}

/** Avancement d'une unité entre 0 et 1 (leçons + contrôle). */
export function unitProgress(p: P, unit: Unit): number {
  const steps = unit.lessons.length + 1;
  const done = unit.lessons.filter((l) => isLessonDone(p, l)).length + (isUnitValidated(p, unit) ? 1 : 0);
  return done / steps;
}

export type NextStep =
  | { kind: 'lesson'; unit: Unit; lesson: Lesson; index: number }
  | { kind: 'test'; unit: Unit; failed: boolean }
  | { kind: 'exam'; exam: Exam }
  | { kind: 'done' };

export function nextStep(p: P): NextStep {
  for (const exam of EXAMS) {
    if (isExamUnlocked(p, exam) && bestGrade(p, exam.id) == null) return { kind: 'exam', exam };
  }
  for (const unit of UNITS) {
    if (isUnitValidated(p, unit)) continue;
    const index = unit.lessons.findIndex((l) => !isLessonDone(p, l));
    if (index >= 0) return { kind: 'lesson', unit, lesson: unit.lessons[index], index };
    return { kind: 'test', unit, failed: bestGrade(p, testIdOf(unit)) != null };
  }
  return { kind: 'done' };
}

/** Devoirs à rendre : leçons faites dont les devoirs ne sont pas encore rendus. */
export function homeworkDue(p: P): { unit: Unit; lesson: Lesson }[] {
  return UNITS.flatMap((unit) =>
    unit.lessons.filter((l) => isLessonDone(p, l) && !p.homework[l.id]).map((lesson) => ({ unit, lesson })),
  );
}

/** Contrôles non validés pour lesquels une remédiation est proposée. */
export function remediationDue(p: P) {
  return UNITS.filter((u) => {
    const best = bestGrade(p, testIdOf(u));
    return best != null && best < PASS_MARK;
  }).map((u) => ({ unit: u, assessment: getAssessment(testIdOf(u))! }));
}

export function dueCardIds(p: P, today: string): string[] {
  return Object.values(p.cards)
    .filter((c) => isDue(c, today))
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0))
    .map((c) => c.id);
}

/** Nombre de jours d'affilée travaillés jusqu'à aujourd'hui (ou hier). */
export function streak(studyDays: string[], today: string): number {
  const set = new Set(studyDays);
  const d = new Date(today + 'T12:00:00');
  if (!set.has(today)) d.setDate(d.getDate() - 1);
  let n = 0;
  for (;;) {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!set.has(key)) return n;
    n++;
    d.setDate(d.getDate() - 1);
  }
}
