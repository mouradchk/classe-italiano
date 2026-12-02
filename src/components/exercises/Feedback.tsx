import { View } from 'react-native';

import { SpeakButton } from '@/components/ui/Button';
import { Rich, Txt } from '@/components/ui/primitives';
import type { Exercise } from '@/content/types';
import type { Result } from '@/engine/grading';
import { Radius, Space, useColors } from '@/theme';

const TITLES = {
  correct: ['Giusto! ✓', 'Esatto! ✓', 'Perfetto! ✓', 'Bravo! ✓'],
  accent: ['Quasi! Attention aux accents'],
  close: ['Quasi! Presque…'],
  wrong: ['Sbagliato…'],
};

/** Encadré de correction affiché après chaque réponse (mode entraînement). */
export function Feedback({ exercise, result }: { exercise: Exercise; result: Result }) {
  const c = useColors();
  const ok = result.verdict === 'correct';
  const tone = ok ? 'green' : result.verdict === 'wrong' ? 'red' : 'amber';
  const bg = ok ? c.greenSoft : result.verdict === 'wrong' ? c.redSoft : c.amberSoft;
  const titles = TITLES[result.verdict];
  const title =
    exercise.type === 'speak'
      ? ok
        ? 'Brava/o! Continue comme ça.'
        : "Réécoute le modèle et réessaie plus tard."
      : titles[exercise.id.length % titles.length];
  const showExpected = !ok && exercise.type !== 'speak' && exercise.type !== 'match';
  const italianAnswer =
    showExpected && !(exercise.type === 'translate' && exercise.direction === 'it-fr') && exercise.type !== 'mcq';

  return (
    <View accessibilityLiveRegion="polite" style={{ backgroundColor: bg, borderRadius: Radius.md, padding: Space.md, gap: Space.xs }}>
      <Txt bold="black" size={18} tone={tone}>
        {title}
      </Txt>
      {showExpected ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.sm }}>
          <Txt bold style={{ flex: 1 }}>
            Réponse : <Txt bold tone="red">{result.expected}</Txt>
          </Txt>
          {italianAnswer ? <SpeakButton text={result.expected} size={36} /> : null}
        </View>
      ) : null}
      {result.note ? <Txt size={14}>{result.note}</Txt> : null}
      {exercise.explanation ? <Rich size={14} tone="inkSoft">{`💡 ${exercise.explanation}`}</Rich> : null}
    </View>
  );
}
