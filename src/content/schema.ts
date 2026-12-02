import { z } from 'zod';

const Skill = z.enum(['grammatica', 'lessico', 'ascolto', 'scrittura']);
const Pair = z.object({ it: z.string().min(1), fr: z.string().min(1) });

export const VocabItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  it: z.string().min(1),
  fr: z.string().min(1),
  /** Genre pour les noms. */
  g: z.enum(['m', 'f']).optional(),
  example: Pair.optional(),
});

export const PERSONS = ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'] as const;

export const VerbSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  inf: z.string().min(1),
  fr: z.string().min(1),
  tense: z.string().min(1),
  /** 6 formes : io, tu, lui/lei, noi, voi, loro. */
  forms: z.array(z.string().min(1)).length(6),
});

export const LessonBlockSchema = z.discriminatedUnion('type', [
  /** Paragraphe. `**gras**` est supporté. */
  z.object({ type: z.literal('text'), body: z.string() }),
  /** Encadré de règle (« La regola »). */
  z.object({ type: z.literal('rule'), title: z.string(), body: z.string() }),
  /** Piège fréquent pour les francophones. */
  z.object({ type: z.literal('attention'), body: z.string() }),
  /** Tableau ; la colonne `speak` (index) est lisible à voix haute. */
  z.object({
    type: z.literal('table'),
    title: z.string().optional(),
    headers: z.array(z.string()),
    rows: z.array(z.array(z.string())),
    speak: z.number().int().min(0).optional(),
  }),
  z.object({ type: z.literal('examples'), items: z.array(Pair).min(1) }),
  z.object({
    type: z.literal('dialogue'),
    title: z.string(),
    lines: z.array(Pair.extend({ who: z.string() })).min(2),
  }),
  /** Liste de mots du vocabulaire de l'unité (par id). */
  z.object({ type: z.literal('vocab'), title: z.string().optional(), ids: z.array(z.string()).min(1) }),
  /** Tableau de conjugaison d'un verbe de l'unité (par id). */
  z.object({ type: z.literal('verb'), id: z.string() }),
]);

const base = {
  id: z.string().regex(/^[a-z0-9-]+$/),
  skill: Skill,
  points: z.number().positive().optional(),
  /** Consigne affichée au-dessus de l'exercice (sinon consigne par défaut). */
  instruction: z.string().optional(),
  explanation: z.string().optional(),
};

export const ExerciseSchema = z.discriminatedUnion('type', [
  z.object({
    ...base,
    type: z.literal('mcq'),
    prompt: z.string(),
    /** Texte italien lu à voix haute (QCM audio). */
    audio: z.string().optional(),
    choices: z.array(z.string()).min(2),
    answer: z.number().int().min(0),
  }),
  z.object({
    ...base,
    type: z.literal('fill'),
    /** Phrase avec un ou plusieurs trous `___`. */
    sentence: z.string().includes('___'),
    /** Pour chaque trou, les réponses acceptées. */
    answers: z.array(z.array(z.string().min(1)).min(1)).min(1),
    /** Si présent : étiquettes à choisir au lieu de la saisie. */
    choices: z.array(z.string()).optional(),
    translation: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal('translate'),
    direction: z.enum(['fr-it', 'it-fr']),
    source: z.string(),
    answers: z.array(z.string().min(1)).min(1),
    /** Si présent : mode « banque de mots » (mots corrects + intrus). */
    wordBank: z.array(z.string()).optional(),
  }),
  z.object({
    ...base,
    type: z.literal('match'),
    pairs: z.array(z.tuple([z.string(), z.string()])).min(3).max(6),
  }),
  z.object({
    ...base,
    type: z.literal('order'),
    /** Mots dans l'ordre correct. */
    words: z.array(z.string()).min(3),
    /** Autres ordres acceptés (phrases complètes). */
    alternatives: z.array(z.string()).optional(),
    translation: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal('conjugate'),
    verb: z.string(),
    tense: z.string(),
    /** Personnes à compléter (indices 0-5) ; défaut : toutes. */
    persons: z.array(z.number().int().min(0).max(5)).optional(),
    forms: z.array(z.string()).length(6),
  }),
  z.object({
    ...base,
    type: z.literal('dictation'),
    text: z.string(),
    accept: z.array(z.string()).optional(),
    translation: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal('speak'),
    text: z.string(),
    translation: z.string(),
  }),
]);

export const LessonSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string(),
  subtitle: z.string(),
  blocks: z.array(LessonBlockSchema).min(1),
  exercises: z.array(ExerciseSchema).min(3),
  homework: z.array(ExerciseSchema).min(3),
});

export const UnitSchema = z.object({
  id: z.string().regex(/^a\d-u\d{2}$/),
  number: z.number().int().positive(),
  title: z.string(),
  subtitle: z.string(),
  emoji: z.string(),
  objectives: z.array(z.string()).min(1),
  vocab: z.array(VocabItemSchema).min(1),
  verbs: z.array(VerbSchema),
  lessons: z.array(LessonSchema).min(1),
  /** Fiche de révision : points clés de l'unité. */
  summary: z.array(z.string()).min(1),
  test: z.array(ExerciseSchema).min(8),
});

export const ExamSchema = z.object({
  id: z.string().regex(/^a\d-esame-\d$/),
  title: z.string(),
  term: z.number().int().positive(),
  /** L'examen porte sur les unités jusqu'à celle-ci (incluse). */
  afterUnit: z.number().int().positive(),
  fromUnit: z.number().int().positive(),
  exercises: z.array(ExerciseSchema).min(10),
});
