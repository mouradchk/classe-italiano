import { useState } from 'react';
import { View } from 'react-native';

import { PERSONS } from '@/content/schema';
import { conjugatePersons } from '@/engine/grading';
import { Card, Hand, Txt } from '@/components/ui/primitives';
import { Space } from '@/theme';

import { ItalianInput } from '../inputs';
import type { ExProps } from './props';

export function ConjugateExercise({ ex, locked, onChange }: ExProps<'conjugate'>) {
  const persons = conjugatePersons(ex);
  const [values, setValues] = useState<string[]>(() => persons.map(() => ''));

  const update = (i: number, t: string) => {
    const next = values.map((v, k) => (k === i ? t : v));
    setValues(next);
    onChange(next.every((v) => v.trim()) ? { type: 'texts', values: next } : null);
  };

  return (
    <View style={{ gap: Space.md }}>
      <Txt tone="inkSoft">{ex.instruction ?? 'Conjugue le verbe.'}</Txt>
      <Card>
        <Hand size={26}>
          {ex.verb} <Txt tone="inkSoft">— {ex.tense}</Txt>
        </Hand>
        <View style={{ gap: Space.sm, marginTop: Space.sm }}>
          {PERSONS.map((p, idx) => {
            const k = persons.indexOf(idx);
            return (
              <View key={p} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: Space.md }}>
                <Txt bold tone="inkSoft" style={{ width: 64, paddingTop: 8 }}>
                  {p}
                </Txt>
                {k >= 0 ? (
                  <ItalianInput
                    compact
                    style={{ flex: 1 }}
                    value={values[k]}
                    editable={!locked}
                    accessibilityLabel={`${ex.verb}, ${p}`}
                    onChangeText={(t) => update(k, t)}
                  />
                ) : (
                  <Txt tone="inkFaint" style={{ paddingTop: 8 }}>
                    {ex.forms[idx]}
                  </Txt>
                )}
              </View>
            );
          })}
        </View>
      </Card>
    </View>
  );
}
