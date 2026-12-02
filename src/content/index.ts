/**
 * Point d'entrée du programme. Pour ajouter une unité : créer le JSON dans
 * `a1/` puis l'ajouter à la liste ci-dessous (le test de contenu le validera).
 */
import examsJson from './a1/exams.json';
import u01 from './a1/unit-01.json';
import u02 from './a1/unit-02.json';
import u03 from './a1/unit-03.json';
import u04 from './a1/unit-04.json';
import u05 from './a1/unit-05.json';
import u06 from './a1/unit-06.json';
import u07 from './a1/unit-07.json';
import u08 from './a1/unit-08.json';
import u09 from './a1/unit-09.json';
import u10 from './a1/unit-10.json';
import type { Assessment, Exam, Exercise, Lesson, Unit, VocabItem } from './types';

export const UNITS: Unit[] = ([u01, u02, u03, u04, u05, u06, u07, u08, u09, u10] as Unit[]).sort((a, b) => a.number - b.number);
export const EXAMS: Exam[] = examsJson as Exam[];

/** Durée d'un trimestre (en unités). */
export const UNITS_PER_TERM = 5;
export const termOf = (unit: Unit) => Math.ceil(unit.number / UNITS_PER_TERM);

export const testIdOf = (unit: Unit) => `${unit.id}-test`;

export function getUnit(id: string): Unit | undefined {
  return UNITS.find((u) => u.id === id);
}

export function getLesson(id: string): { unit: Unit; lesson: Lesson; index: number } | undefined {
  for (const unit of UNITS) {
    const index = unit.lessons.findIndex((l) => l.id === id);
    if (index >= 0) return { unit, lesson: unit.lessons[index], index };
  }
  return undefined;
}

export function getAssessment(id: string): Assessment | undefined {
  const unit = UNITS.find((u) => testIdOf(u) === id);
  if (unit) {
    return {
      id,
      kind: 'interrogazione',
      title: `Interrogazione — Unità ${unit.number}`,
      exercises: unit.test,
      unitIds: [unit.id],
    };
  }
  const exam = EXAMS.find((e) => e.id === id);
  if (exam) {
    return {
      id,
      kind: 'esame',
      title: exam.title,
      exercises: exam.exercises,
      unitIds: UNITS.filter((u) => u.number >= exam.fromUnit && u.number <= exam.afterUnit).map((u) => u.id),
    };
  }
  return undefined;
}

export function findVocab(unit: Unit, id: string): VocabItem | undefined {
  return unit.vocab.find((v) => v.id === id);
}

/** Mots introduits par une leçon (blocs « vocab »). */
export function lessonVocab(unit: Unit, lesson: Lesson): VocabItem[] {
  return lesson.blocks
    .flatMap((b) => (b.type === 'vocab' ? b.ids : []))
    .map((id) => findVocab(unit, id))
    .filter((v): v is VocabItem => !!v);
}

/** Verbes présentés dans une leçon (blocs « verb »). */
export function lessonVerbs(unit: Unit, lesson: Lesson) {
  return lesson.blocks
    .flatMap((b) => (b.type === 'verb' ? [b.id] : []))
    .map((id) => unit.verbs.find((v) => v.id === id))
    .filter((v) => !!v);
}

// ---- Fiches de révision (répétition espacée) ----

export type Flashcard =
  | { id: string; kind: 'vocab'; unit: Unit; item: VocabItem }
  | { id: string; kind: 'verb'; unit: Unit; verb: Unit['verbs'][number]; person: number };

export const vocabCardId = (unit: Unit, v: VocabItem) => `v:${unit.id}:${v.id}`;
export const verbCardId = (verbId: string, person: number) => `c:${verbId}:${person}`;

/** Ids des fiches créées quand l'élève étudie une leçon. */
export function lessonCardIds(unit: Unit, lesson: Lesson): string[] {
  const vocab = lessonVocab(unit, lesson).map((v) => vocabCardId(unit, v));
  const verbs = lessonVerbs(unit, lesson).flatMap((v) => [0, 1, 2, 3, 4, 5].map((p) => verbCardId(v.id, p)));
  return [...vocab, ...verbs];
}

export function getFlashcard(id: string): Flashcard | undefined {
  const [kind, a, b] = id.split(':');
  if (kind === 'v') {
    const unit = getUnit(a);
    const item = unit && findVocab(unit, b);
    return unit && item ? { id, kind: 'vocab', unit, item } : undefined;
  }
  if (kind === 'c') {
    for (const unit of UNITS) {
      const verb = unit.verbs.find((v) => v.id === a);
      if (verb) return { id, kind: 'verb', unit, verb, person: Number(b) };
    }
  }
  return undefined;
}

// ---- Remédiation ----

/**
 * Exercices de rattrapage après un contrôle raté : les exercices
 * d'entraînement des unités concernées, en priorité ceux des compétences
 * où l'élève s'est trompé.
 */
export function remedialSet(assessment: Assessment, mistakes: string[], size = 10): Exercise[] {
  const weakSkills = new Set(
    assessment.exercises.filter((e) => mistakes.includes(e.id)).map((e) => e.skill),
  );
  const pool = UNITS.filter((u) => assessment.unitIds.includes(u.id)).flatMap((u) =>
    u.lessons.flatMap((l) => [...l.exercises, ...l.homework]),
  );
  const weak = pool.filter((e) => weakSkills.has(e.skill));
  const others = pool.filter((e) => !weakSkills.has(e.skill));
  return [...weak, ...others].slice(0, size);
}
