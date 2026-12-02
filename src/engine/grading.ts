/**
 * Correction tolérante des réponses, « comme un prof » :
 * - la casse, la ponctuation et les espaces en trop ne comptent pas ;
 * - un accent oublié ou faux donne « presque » (demi-point) avec une remarque ;
 * - une seule faute de frappe sur un mot long est signalée mais comptée fausse.
 */
import type { Exercise } from '@/content/types';

export type Verdict = 'correct' | 'accent' | 'close' | 'wrong';

export type Result = {
  verdict: Verdict;
  /** Fraction des points obtenus (0 à 1). */
  score: number;
  /** Réponse attendue, à afficher dans la correction. */
  expected: string;
  /** Remarque pour l'élève (accents, orthographe…). */
  note?: string;
};

/** Réponse de l'élève, selon le type d'exercice. */
export type Answer =
  | { type: 'choice'; index: number }
  | { type: 'text'; value: string }
  | { type: 'texts'; values: string[] }
  | { type: 'pairs'; matches: number[] }
  | { type: 'self'; ok: boolean };

const APOSTROPHES = /[’‘`´ʼ]/g;
const PUNCTUATION = /[.,;:!?¡¿"«»“”()\-–—…]/g;

/** Minuscules, apostrophes unifiées, sans ponctuation ni espaces superflus. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(APOSTROPHES, "'")
    .replace(PUNCTUATION, ' ')
    .replace(/\s*'\s*/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripAccents(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

const VERDICT_SCORE: Record<Verdict, number> = { correct: 1, accent: 0.5, close: 0, wrong: 0 };

/** Compare une saisie libre à une liste de réponses acceptées. */
export function gradeText(input: string, accepted: string[]): Result {
  const expected = accepted[0];
  const given = normalize(input);
  if (!given) return { verdict: 'wrong', score: 0, expected };

  const targets = accepted.map(normalize);
  if (targets.includes(given)) return { verdict: 'correct', score: 1, expected };

  const bare = stripAccents(given);
  const accentMatch = accepted.find((a) => stripAccents(normalize(a)) === bare);
  if (accentMatch) {
    return {
      verdict: 'accent',
      score: VERDICT_SCORE.accent,
      expected: accentMatch,
      note: `Attention aux accents : on écrit « ${accentMatch} ».`,
    };
  }

  const closest = accepted.find((a) => {
    const t = stripAccents(normalize(a));
    return t.length >= 5 && levenshtein(bare, t) === 1;
  });
  if (closest) {
    return {
      verdict: 'close',
      score: 0,
      expected: closest,
      note: `Presque ! Une petite faute d'orthographe : « ${closest} ».`,
    };
  }
  return { verdict: 'wrong', score: 0, expected };
}

function combine(results: Result[], expected: string): Result {
  const score = results.reduce((s, r) => s + r.score, 0) / results.length;
  const verdict: Verdict = results.every((r) => r.verdict === 'correct')
    ? 'correct'
    : results.every((r) => r.verdict === 'correct' || r.verdict === 'accent')
      ? 'accent'
      : 'wrong';
  const note = results.find((r) => r.note)?.note;
  return { verdict, score, expected, note };
}

export function fillExpected(sentence: string, answers: string[][]): string {
  let i = 0;
  return sentence.replace(/___/g, () => answers[i++]?.[0] ?? '___');
}

/** Phrase attendue pour un exercice (utile pour l'affichage et l'audio). */
export function expectedAnswer(ex: Exercise): string {
  switch (ex.type) {
    case 'mcq':
      return ex.choices[ex.answer];
    case 'fill':
      return fillExpected(ex.sentence, ex.answers);
    case 'translate':
      return ex.answers[0];
    case 'match':
      return ex.pairs.map(([a, b]) => `${a} = ${b}`).join(' · ');
    case 'order':
      return ex.words.join(' ');
    case 'conjugate':
      return ex.forms.join(', ');
    case 'dictation':
      return ex.text;
    case 'speak':
      return ex.text;
  }
}

export function conjugatePersons(ex: Extract<Exercise, { type: 'conjugate' }>): number[] {
  return ex.persons ?? [0, 1, 2, 3, 4, 5];
}

/** Corrige une réponse à un exercice. */
export function grade(ex: Exercise, answer: Answer): Result {
  const expected = expectedAnswer(ex);
  const wrong: Result = { verdict: 'wrong', score: 0, expected };

  switch (ex.type) {
    case 'mcq':
      if (answer.type !== 'choice') return wrong;
      return answer.index === ex.answer ? { verdict: 'correct', score: 1, expected } : wrong;

    case 'fill': {
      if (answer.type !== 'texts' || answer.values.length !== ex.answers.length) return wrong;
      const parts = ex.answers.map((acc, i) => gradeText(answer.values[i] ?? '', acc));
      return combine(parts, expected);
    }

    case 'translate':
      if (answer.type !== 'text') return wrong;
      return gradeText(answer.value, ex.answers);

    case 'order':
      if (answer.type !== 'text') return wrong;
      return gradeText(answer.value, [ex.words.join(' '), ...(ex.alternatives ?? [])]);

    case 'dictation':
      if (answer.type !== 'text') return wrong;
      return gradeText(answer.value, [ex.text, ...(ex.accept ?? [])]);

    case 'conjugate': {
      const persons = conjugatePersons(ex);
      if (answer.type !== 'texts' || answer.values.length !== persons.length) return wrong;
      const parts = persons.map((p, i) => gradeText(answer.values[i] ?? '', [ex.forms[p]]));
      return combine(parts, persons.map((p) => ex.forms[p]).join(', '));
    }

    case 'match': {
      // matches[i] = index de l'élément de droite associé au i-ème élément de gauche
      if (answer.type !== 'pairs' || answer.matches.length !== ex.pairs.length) return wrong;
      const good = answer.matches.filter((m, i) => m === i).length;
      const score = good / ex.pairs.length;
      return { verdict: score === 1 ? 'correct' : 'wrong', score, expected };
    }

    case 'speak':
      if (answer.type !== 'self') return wrong;
      return answer.ok ? { verdict: 'correct', score: 1, expected } : wrong;
  }
}
