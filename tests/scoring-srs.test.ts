import type { Exercise } from '@/content/types';
import { appreciation, computeGrade, formatGrade } from '@/engine/scoring';
import { addDays, newCard, review } from '@/engine/srs';
import { streak } from '@/engine/progression';

const ex = (id: string, skill: Exercise['skill'], points = 1): Exercise => ({
  id,
  type: 'mcq',
  skill,
  points,
  prompt: '?',
  choices: ['a', 'b'],
  answer: 0,
});
const res = (score: number) => ({ verdict: score === 1 ? ('correct' as const) : ('wrong' as const), score, expected: 'a' });

describe('computeGrade', () => {
  it('calcule une note sur 20 pondérée, arrondie au demi-point', () => {
    const g = computeGrade([
      { exercise: ex('1', 'grammatica', 2), result: res(1) },
      { exercise: ex('2', 'lessico'), result: res(0) },
      { exercise: ex('3', 'lessico'), result: res(1) },
    ]);
    expect(g.grade).toBe(15); // 3/4
    expect(g.bySkill).toEqual({ grammatica: 20, lessico: 10 });
    expect(g.mistakes).toEqual(['2']);
  });

  it("ne note pas l'oral auto-évalué", () => {
    const speak: Exercise = { id: 's', type: 'speak', skill: 'ascolto', text: 'ciao', translation: 'salut' };
    const g = computeGrade([
      { exercise: ex('1', 'lessico'), result: res(1) },
      { exercise: speak, result: res(0) },
    ]);
    expect(g.grade).toBe(20);
  });
});

describe('appreciation / format', () => {
  it('donne une appréciation scolaire', () => {
    expect(appreciation(19).label).toBe('Eccellente!');
    expect(appreciation(10).label).toBe('Sufficiente');
    expect(appreciation(9.5).label).toBe('Da rivedere');
  });
  it('formate à la française', () => {
    expect(formatGrade(14.5)).toBe('14,5');
    expect(formatGrade(null)).toBe('—');
  });
});

describe('srs', () => {
  const today = '2026-12-02';
  it('espace les révisions quand on réussit', () => {
    let c = newCard('x', today);
    c = review(c, 'good', today);
    expect(c.due).toBe('2026-12-03');
    c = review(c, 'good', c.due);
    expect(c.interval).toBe(4);
    c = review(c, 'good', c.due);
    expect(c.interval).toBe(10);
  });
  it('remet la carte à aujourd’hui en cas d’oubli', () => {
    let c = review(review(newCard('x', today), 'good', today), 'again', today);
    expect(c.due).toBe(today);
    expect(c.reps).toBe(0);
    expect(c.lapses).toBe(1);
  });
  it('gère les changements de mois', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  });
});

describe('streak', () => {
  it("compte les jours consécutifs, même si aujourd'hui n'est pas encore fait", () => {
    expect(streak(['2026-11-29', '2026-11-30', '2026-12-01'], '2026-12-02')).toBe(3);
    expect(streak(['2026-12-02', '2026-12-01'], '2026-12-02')).toBe(2);
    expect(streak(['2026-11-28'], '2026-12-02')).toBe(0);
  });
});
