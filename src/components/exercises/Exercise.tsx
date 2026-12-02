import type { Exercise } from '@/content/types';
import type { Answer, Result } from '@/engine/grading';

import { ConjugateExercise } from './types/Conjugate';
import { DictationExercise } from './types/Dictation';
import { FillExercise } from './types/Fill';
import { MatchExercise } from './types/Match';
import { McqExercise } from './types/Mcq';
import { OrderExercise } from './types/Order';
import { SpeakExercise } from './types/Speak';
import { TranslateExercise } from './types/Translate';

type Props = { ex: Exercise; locked: boolean; result?: Result; onChange: (a: Answer | null) => void };

/** Affiche le bon composant selon le type d'exercice. */
export function ExerciseView({ ex, ...rest }: Props) {
  switch (ex.type) {
    case 'mcq':
      return <McqExercise ex={ex} {...rest} />;
    case 'fill':
      return <FillExercise ex={ex} {...rest} />;
    case 'translate':
      return <TranslateExercise ex={ex} {...rest} />;
    case 'match':
      return <MatchExercise ex={ex} {...rest} />;
    case 'order':
      return <OrderExercise ex={ex} {...rest} />;
    case 'conjugate':
      return <ConjugateExercise ex={ex} {...rest} />;
    case 'dictation':
      return <DictationExercise ex={ex} {...rest} />;
    case 'speak':
      return <SpeakExercise ex={ex} {...rest} />;
  }
}
