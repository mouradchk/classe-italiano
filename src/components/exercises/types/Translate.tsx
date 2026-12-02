import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { SpeakButton } from '@/components/ui/Button';
import { Card, Txt } from '@/components/ui/primitives';
import { Space } from '@/theme';

import { ItalianInput, shuffleDifferent, WordBank } from '../inputs';
import type { ExProps } from './props';

export function TranslateExercise({ ex, locked, onChange }: ExProps<'translate'>) {
  const toItalian = ex.direction === 'fr-it';
  const bank = useMemo(() => (ex.wordBank ? shuffleDifferent(ex.wordBank) : null), [ex.wordBank]);
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<number[]>([]);

  const setPickedAndReport = (next: number[]) => {
    setPicked(next);
    onChange(next.length ? { type: 'text', value: next.map((i) => bank![i]).join(' ') } : null);
  };

  return (
    <View style={{ gap: Space.md }}>
      <Txt tone="inkSoft">{ex.instruction ?? (toItalian ? 'Traduis en italien.' : 'Traduis en français.')}</Txt>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
        {!toItalian ? <SpeakButton text={ex.source} /> : null}
        <Txt size={20} bold style={{ flex: 1 }}>
          {ex.source}
        </Txt>
      </Card>
      {bank ? (
        <WordBank
          words={bank}
          picked={picked}
          locked={locked}
          onPick={(i) => setPickedAndReport([...picked, i])}
          onUnpick={(pos) => setPickedAndReport(picked.filter((_, k) => k !== pos))}
        />
      ) : (
        <ItalianInput
          value={text}
          editable={!locked}
          multiline
          placeholder={toItalian ? 'Scrivi in italiano…' : 'Écris en français…'}
          onChangeText={(t) => {
            setText(t);
            onChange(t.trim() ? { type: 'text', value: t } : null);
          }}
        />
      )}
    </View>
  );
}
