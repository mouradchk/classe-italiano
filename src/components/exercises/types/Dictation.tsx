import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { speakItalian } from '@/audio/speak';
import { SpeakButton } from '@/components/ui/Button';
import { Txt } from '@/components/ui/primitives';
import { Space } from '@/theme';

import { ItalianInput } from '../inputs';
import type { ExProps } from './props';

export function DictationExercise({ ex, locked, onChange }: ExProps<'dictation'>) {
  const [text, setText] = useState('');
  useEffect(() => {
    const t = setTimeout(() => speakItalian(ex.text), 400);
    return () => clearTimeout(t);
  }, [ex.text]);
  return (
    <View style={{ gap: Space.md }}>
      <Txt tone="inkSoft">{ex.instruction ?? 'Dettato : écoute et écris ce que tu entends.'}</Txt>
      <View style={{ flexDirection: 'row', gap: Space.md, alignSelf: 'center' }}>
        <SpeakButton text={ex.text} size={64} />
        <SpeakButton text={ex.text} size={48} slow />
      </View>
      <ItalianInput
        value={text}
        editable={!locked}
        placeholder="Scrivi qui…"
        onChangeText={(t) => {
          setText(t);
          onChange(t.trim() ? { type: 'text', value: t } : null);
        }}
      />
      {locked && ex.translation ? (
        <Txt tone="inkSoft" size={14} style={{ fontStyle: 'italic' }}>
          ({ex.translation})
        </Txt>
      ) : null}
    </View>
  );
}
