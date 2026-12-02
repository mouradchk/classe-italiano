/**
 * Valide tout le contenu pédagogique : schéma, références, cohérence des
 * exercices. Lancer `npm test` après chaque modification d'un JSON.
 */
import { EXAMS, UNITS } from '@/content';
import { ExamSchema, UnitSchema } from '@/content/schema';
import type { Exercise } from '@/content/types';
import { grade, normalize, type Answer } from '@/engine/grading';

function checkExercise(ex: Exercise, where: string): string[] {
  const errors: string[] = [];
  const err = (m: string) => errors.push(`${where} › ${ex.id}: ${m}`);
  switch (ex.type) {
    case 'mcq':
      if (ex.answer >= ex.choices.length) err('index de réponse hors limites');
      if (new Set(ex.choices).size !== ex.choices.length) err('choix en double');
      break;
    case 'fill': {
      const blanks = ex.sentence.split('___').length - 1;
      if (blanks !== ex.answers.length) err(`${blanks} trous mais ${ex.answers.length} réponses`);
      if (ex.choices) {
        for (const acc of ex.answers) {
          if (!ex.choices.includes(acc[0])) err(`la réponse « ${acc[0]} » manque dans les étiquettes`);
        }
      }
      break;
    }
    case 'translate':
      if (ex.wordBank) {
        const bank = [...ex.wordBank];
        for (const w of ex.answers[0].split(' ')) {
          const i = bank.indexOf(w);
          if (i < 0) err(`le mot « ${w} » manque dans la banque`);
          else bank.splice(i, 1);
        }
      }
      break;
    case 'order':
      if (new Set(ex.words.map(normalize)).size !== ex.words.length) {
        // des mots identiques rendraient l'ordre ambigu sans alternatives
        if (!ex.alternatives?.length) err('mots en double sans alternative');
      }
      break;
    case 'match': {
      const lefts = ex.pairs.map((p) => p[0]);
      const rights = ex.pairs.map((p) => p[1]);
      if (new Set(lefts).size !== lefts.length || new Set(rights).size !== rights.length) err('paires en double');
      break;
    }
  }
  return errors;
}

describe('contenu A1', () => {
  it('contient des unités numérotées sans trou', () => {
    expect(UNITS.length).toBeGreaterThan(0);
    UNITS.forEach((u, i) => expect(u.number).toBe(i + 1));
  });

  it.each(UNITS.map((u) => [u.id, u] as const))('%s respecte le schéma', (_, unit) => {
    const parsed = UnitSchema.safeParse(unit);
    if (!parsed.success) throw new Error(JSON.stringify(parsed.error.issues.slice(0, 5), null, 2));
  });

  it('a des ids uniques partout', () => {
    const seen = new Map<string, string>();
    const dup: string[] = [];
    const add = (id: string, where: string) => {
      if (seen.has(id)) dup.push(`${id} (${where} / ${seen.get(id)})`);
      seen.set(id, where);
    };
    for (const u of UNITS) {
      add(u.id, 'unit');
      for (const l of u.lessons) {
        add(l.id, u.id);
        [...l.exercises, ...l.homework].forEach((e) => add(e.id, l.id));
      }
      u.test.forEach((e) => add(e.id, `${u.id}-test`));
      const vocab = new Set<string>();
      u.vocab.forEach((v) => {
        if (vocab.has(v.id)) dup.push(`vocab ${u.id}:${v.id}`);
        vocab.add(v.id);
      });
      u.verbs.forEach((v) => add(v.id, `${u.id} verbs`));
    }
    for (const e of EXAMS) {
      add(e.id, 'exam');
      e.exercises.forEach((x) => add(x.id, e.id));
    }
    expect(dup).toEqual([]);
  });

  it('ne référence que du vocabulaire et des verbes existants', () => {
    const errors: string[] = [];
    for (const u of UNITS) {
      for (const l of u.lessons) {
        for (const b of l.blocks) {
          if (b.type === 'vocab') {
            b.ids.filter((id) => !u.vocab.some((v) => v.id === id)).forEach((id) => errors.push(`${l.id}: vocab ${id}`));
          }
          if (b.type === 'verb' && !u.verbs.some((v) => v.id === b.id)) errors.push(`${l.id}: verbe ${b.id}`);
        }
      }
    }
    expect(errors).toEqual([]);
  });

  it('a des exercices cohérents', () => {
    const errors: string[] = [];
    for (const u of UNITS) {
      for (const l of u.lessons) [...l.exercises, ...l.homework].forEach((e) => errors.push(...checkExercise(e, l.id)));
      u.test.forEach((e) => errors.push(...checkExercise(e, `${u.id}-test`)));
    }
    for (const x of EXAMS) x.exercises.forEach((e) => errors.push(...checkExercise(e, x.id)));
    expect(errors).toEqual([]);
  });

  it('accepte la réponse attendue de chaque exercice', () => {
    const perfect = (ex: Exercise): Answer => {
      switch (ex.type) {
        case 'mcq':
          return { type: 'choice', index: ex.answer };
        case 'fill':
          return { type: 'texts', values: ex.answers.map((a) => a[0]) };
        case 'translate':
          return { type: 'text', value: ex.answers[0] };
        case 'order':
          return { type: 'text', value: ex.words.join(' ') };
        case 'conjugate':
          return { type: 'texts', values: (ex.persons ?? [0, 1, 2, 3, 4, 5]).map((p) => ex.forms[p]) };
        case 'dictation':
          return { type: 'text', value: ex.text };
        case 'match':
          return { type: 'pairs', matches: ex.pairs.map((_, i) => i) };
        case 'speak':
          return { type: 'self', ok: true };
      }
    };
    const all = [
      ...UNITS.flatMap((u) => [...u.lessons.flatMap((l) => [...l.exercises, ...l.homework]), ...u.test]),
      ...EXAMS.flatMap((e) => e.exercises),
    ];
    const failing = all.filter((ex) => grade(ex, perfect(ex)).verdict !== 'correct').map((ex) => ex.id);
    expect(failing).toEqual([]);
  });

  it('valide les examens', () => {
    for (const e of EXAMS) {
      const parsed = ExamSchema.safeParse(e);
      if (!parsed.success) throw new Error(`${e.id}: ${JSON.stringify(parsed.error.issues.slice(0, 5))}`);
    }
  });
});
