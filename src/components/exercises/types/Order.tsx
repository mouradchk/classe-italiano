import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Txt } from '@/components/ui/primitives';
import { Space } from '@/theme';

import { shuffleDifferent, WordBank } from '../inputs';
import type { ExProps } from './props';

export function OrderExercise({ ex, locked, onChange }: ExProps<'order'>) {
  const words = useMemo(() => shuffleDifferent(ex.words), [ex.words]);
  const [picked, setPicked] = useState<number[]>([]);
  const update = (next: number[]) => {
    setPicked(next);
    onChange(next.length === words.length ? { type: 'text', value: next.map((i) => words[i]).join(' ') } : null);
  };
  return (
    <View style={{ gap: Space.md }}>
      <Txt tone="inkSoft">{ex.instruction ?? 'Remets les mots dans le bon ordre.'}</Txt>
      {ex.translation ? (
        <Txt size={18} bold style={{ fontStyle: 'italic' }}>
          « {ex.translation} »
        </Txt>
      ) : null}
      <WordBank
        words={words}
        picked={picked}
        locked={locked}
        onPick={(i) => update([...picked, i])}
        onUnpick={(pos) => update(picked.filter((_, k) => k !== pos))}
      />
    </View>
  );
}
