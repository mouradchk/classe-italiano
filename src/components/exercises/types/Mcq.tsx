import { useState } from 'react';
import { View } from 'react-native';

import { SpeakButton } from '@/components/ui/Button';
import { Rich } from '@/components/ui/primitives';
import { Space } from '@/theme';

import { Choice } from '../inputs';
import type { ExProps } from './props';

export function McqExercise({ ex, locked, result, onChange }: ExProps<'mcq'>) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <View style={{ gap: Space.md }}>
      <Rich size={19}>{ex.prompt}</Rich>
      {ex.audio ? (
        <View style={{ flexDirection: 'row', gap: Space.md, alignSelf: 'center' }}>
          <SpeakButton text={ex.audio} size={64} />
          <SpeakButton text={ex.audio} size={48} slow />
        </View>
      ) : null}
      <View style={{ gap: Space.sm }}>
        {ex.choices.map((ch, i) => {
          let state: 'idle' | 'selected' | 'correct' | 'wrong' | 'muted' = picked === i ? 'selected' : 'idle';
          if (locked && result) {
            state = i === ex.answer ? 'correct' : picked === i ? 'wrong' : 'muted';
          }
          return (
            <Choice
              key={i}
              label={ch}
              state={state}
              disabled={locked}
              onPress={() => {
                setPicked(i);
                onChange({ type: 'choice', index: i });
              }}
            />
          );
        })}
      </View>
    </View>
  );
}
