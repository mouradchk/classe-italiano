import type { Exercise } from '@/content/types';
import type { Answer, Result } from '@/engine/grading';

export type ExProps<T extends Exercise['type']> = {
  ex: Extract<Exercise, { type: T }>;
  /** Réponse validée : plus de modification possible. */
  locked: boolean;
  /** Résultat affiché (mode entraînement uniquement). */
  result?: Result;
  /** Réponse courante, ou null tant qu'elle est incomplète. */
  onChange: (answer: Answer | null) => void;
};
