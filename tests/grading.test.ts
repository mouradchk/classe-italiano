import type { Exercise } from '@/content/types';
import { grade, gradeText, normalize } from '@/engine/grading';

describe('normalize', () => {
  it('ignore la casse, la ponctuation et les espaces', () => {
    expect(normalize('  Bene,  grazie. E tu? ')).toBe('bene grazie e tu');
  });
  it('unifie les apostrophes', () => {
    expect(normalize('L’amico')).toBe("l'amico");
    expect(normalize("l' amico")).toBe("l'amico");
  });
});

describe('gradeText', () => {
  it('accepte une réponse exacte ou une variante', () => {
    expect(gradeText('siamo francesi', ['Noi siamo francesi.', 'Siamo francesi.']).verdict).toBe('correct');
  });
  it('donne un demi-point pour un accent oublié', () => {
    const r = gradeText('Marco e italiano', ['Marco è italiano.']);
    expect(r.verdict).toBe('accent');
    expect(r.score).toBe(0.5);
    expect(r.note).toMatch(/accents/);
  });
  it("signale une faute de frappe sans donner de point", () => {
    const r = gradeText('famigla', ['famiglia']);
    expect(r.verdict).toBe('close');
    expect(r.score).toBe(0);
  });
  it('refuse une réponse vide ou fausse', () => {
    expect(gradeText('', ['ciao']).verdict).toBe('wrong');
    expect(gradeText('buongiorno', ['ciao']).verdict).toBe('wrong');
  });
});

describe('grade', () => {
  const fill: Exercise = {
    id: 'x',
    type: 'fill',
    skill: 'grammatica',
    sentence: 'Tu ___ italiano? — No, ___ francese.',
    answers: [['sei'], ['sono']],
  };
  it('corrige un texte à trous partiellement juste', () => {
    const r = grade(fill, { type: 'texts', values: ['sei', 'è'] });
    expect(r.score).toBe(0.5);
    expect(r.verdict).toBe('wrong');
    expect(r.expected).toBe('Tu sei italiano? — No, sono francese.');
  });

  it('corrige un appariement', () => {
    const ex: Exercise = {
      id: 'm',
      type: 'match',
      skill: 'lessico',
      pairs: [['a', '1'], ['b', '2'], ['c', '3'], ['d', '4']],
    };
    expect(grade(ex, { type: 'pairs', matches: [0, 1, 2, 3] }).verdict).toBe('correct');
    expect(grade(ex, { type: 'pairs', matches: [1, 0, 2, 3] }).score).toBe(0.5);
  });

  it('corrige une conjugaison partielle', () => {
    const ex: Exercise = {
      id: 'c',
      type: 'conjugate',
      skill: 'grammatica',
      verb: 'essere',
      tense: 'presente',
      persons: [0, 2],
      forms: ['sono', 'sei', 'è', 'siamo', 'siete', 'sono'],
    };
    expect(grade(ex, { type: 'texts', values: ['sono', 'è'] }).verdict).toBe('correct');
    expect(grade(ex, { type: 'texts', values: ['sono', 'e'] }).verdict).toBe('accent');
  });

  it("accepte un ordre alternatif", () => {
    const ex: Exercise = {
      id: 'o',
      type: 'order',
      skill: 'scrittura',
      words: ['Io', 'sono', 'Marco'],
      alternatives: ['Marco sono io'],
    };
    expect(grade(ex, { type: 'text', value: 'Marco sono io' }).verdict).toBe('correct');
  });
});
