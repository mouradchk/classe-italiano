import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ProgressBar, Txt } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/Screen';
import type { Exercise } from '@/content/types';
import { expectedAnswer, grade, type Answer, type Result } from '@/engine/grading';
import { Space } from '@/theme';

import { ExerciseView } from './Exercise';
import { Feedback } from './Feedback';

export type RunItem = { exercise: Exercise; result: Result; given: string };

export function describeAnswer(ex: Exercise, a: Answer | null): string {
  if (!a) return '(pas de réponse)';
  switch (a.type) {
    case 'choice':
      return ex.type === 'mcq' ? ex.choices[a.index] : String(a.index);
    case 'text':
      return a.value;
    case 'texts':
      return a.values.join(' / ');
    case 'pairs':
      return ex.type === 'match' ? a.matches.map((m, i) => `${ex.pairs[i][0]} = ${ex.pairs[m][1]}`).join(' · ') : '';
    case 'self':
      return a.ok ? 'bien dit' : 'à retravailler';
  }
}

/**
 * Enchaîne une série d'exercices.
 * - `practice` : correction immédiate après chaque réponse ;
 * - `test` : aucune aide, la correction arrive à la fin (copie corrigée).
 */
export function Runner({
  exercises,
  mode,
  onFinish,
}: {
  exercises: Exercise[];
  mode: 'practice' | 'test';
  onFinish: (items: RunItem[]) => void;
}) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [checked, setChecked] = useState<Result | null>(null);
  const [items, setItems] = useState<RunItem[]>([]);
  const ex = exercises[index];
  const last = index === exercises.length - 1;

  const advance = (newItems: RunItem[]) => {
    setItems(newItems);
    setAnswer(null);
    setChecked(null);
    if (last) onFinish(newItems);
    else setIndex(index + 1);
  };

  const submit = (skip = false) => {
    const a = skip ? null : answer;
    const result: Result = a ? grade(ex, a) : { verdict: 'wrong', score: 0, expected: expectedAnswer(ex) };
    const item = { exercise: ex, result, given: describeAnswer(ex, a) };
    if (mode === 'practice') {
      setChecked(result);
      setItems([...items, item]);
    } else {
      advance([...items, item]);
    }
  };

  const footer =
    mode === 'practice' && checked ? (
      <View style={{ gap: Space.md }}>
        <Feedback exercise={ex} result={checked} />
        <Button label={last ? 'Voir mon résultat' : 'Continuer'} onPress={() => advance(items)} />
      </View>
    ) : (
      <View style={{ flexDirection: 'row', gap: Space.sm }}>
        {mode === 'test' ? (
          <Button label="Je ne sais pas" variant="secondary" onPress={() => submit(true)} style={{ flex: 1 }} />
        ) : null}
        <Button
          label={mode === 'practice' ? 'Vérifier' : last ? 'Rendre ma copie' : 'Valider'}
          disabled={!answer}
          onPress={() => submit()}
          style={{ flex: mode === 'test' ? 1.4 : 1 }}
        />
      </View>
    );

  return (
    <Screen footer={footer}>
      <View style={{ gap: Space.xs }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt tone="inkSoft" size={13} bold>
            Esercizio {index + 1} / {exercises.length}
          </Txt>
          {mode === 'test' ? (
            <Txt tone="red" size={13} bold>
              ✍️ Contrôle — sans aide
            </Txt>
          ) : null}
        </View>
        <ProgressBar value={(index + (checked ? 1 : 0)) / exercises.length} tone={mode === 'test' ? 'red' : 'green'} />
      </View>
      <ExerciseView
        key={`${ex.id}-${index}`}
        ex={ex}
        locked={!!checked}
        result={checked ?? undefined}
        onChange={setAnswer}
      />
    </Screen>
  );
}
