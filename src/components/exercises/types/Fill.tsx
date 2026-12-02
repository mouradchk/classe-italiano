import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Txt } from '@/components/ui/primitives';
import { Space } from '@/theme';

import { Choice, ItalianInput, shuffle } from '../inputs';
import type { ExProps } from './props';

export function FillExercise({ ex, locked, onChange }: ExProps<'fill'>) {
  const parts = ex.sentence.split('___');
  const blanks = parts.length - 1;
  const [values, setValues] = useState<string[]>(() => Array(blanks).fill(''));
  const chips = useMemo(() => (ex.choices ? shuffle(ex.choices) : null), [ex.choices]);

  const update = (next: string[]) => {
    setValues(next);
    onChange(next.every((v) => v.trim()) ? { type: 'texts', values: next } : null);
  };

  return (
    <View style={{ gap: Space.md }}>
      <Txt tone="inkSoft">{ex.instruction ?? (chips ? 'Choisis le bon mot pour chaque trou.' : 'Complète la phrase.')}</Txt>
      {chips ? (
        <>
          <Txt size={21} bold style={{ lineHeight: 34 }}>
            {parts.map((p, i) => (
              <Txt key={i} size={21} bold>
                {p}
                {i < blanks ? (
                  <Txt
                    size={21}
                    bold
                    tone={values[i] ? 'blue' : 'inkFaint'}
                    onPress={locked ? undefined : () => update(values.map((v, k) => (k === i ? '' : v)))}
                    style={{ textDecorationLine: 'underline' }}>
                    {values[i] || ' ______ '}
                  </Txt>
                ) : null}
              </Txt>
            ))}
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm }}>
            {chips.map((ch) => (
              <Choice
                key={ch}
                label={ch}
                disabled={locked}
                state={values.includes(ch) ? 'selected' : 'idle'}
                onPress={() => {
                  const idx = values.findIndex((v) => !v);
                  if (idx >= 0) update(values.map((v, k) => (k === idx ? ch : v)));
                }}
              />
            ))}
          </View>
        </>
      ) : (
        <View style={{ gap: Space.sm }}>
          {parts.map((p, i) => (
            <View key={i} style={{ gap: Space.sm }}>
              {p.trim() ? (
                <Txt size={20} bold>
                  {p.trim()}
                </Txt>
              ) : null}
              {i < blanks ? (
                <ItalianInput
                  compact
                  value={values[i]}
                  editable={!locked}
                  placeholder={blanks > 1 ? `trou n° ${i + 1}` : 'ta réponse'}
                  onChangeText={(t) => update(values.map((v, k) => (k === i ? t : v)))}
                />
              ) : null}
            </View>
          ))}
        </View>
      )}
      {ex.translation ? (
        <Txt tone="inkSoft" size={14} style={{ fontStyle: 'italic' }}>
          ({ex.translation})
        </Txt>
      ) : null}
    </View>
  );
}
