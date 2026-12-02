import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Txt } from '@/components/ui/primitives';
import { Space } from '@/theme';

import { Choice, shuffleDifferent } from '../inputs';
import type { ExProps } from './props';

/** Appariement : on touche un mot à gauche puis sa traduction à droite. */
export function MatchExercise({ ex, locked, result, onChange }: ExProps<'match'>) {
  const n = ex.pairs.length;
  // ordre d'affichage de la colonne de droite (indices des paires d'origine)
  const rightOrder = useMemo(() => shuffleDifferent(ex.pairs.map((_, i) => i)), [ex.pairs]);
  const [matches, setMatches] = useState<(number | null)[]>(() => Array(n).fill(null));
  const [activeLeft, setActiveLeft] = useState<number | null>(0);

  const update = (next: (number | null)[]) => {
    setMatches(next);
    onChange(next.every((m) => m != null) ? { type: 'pairs', matches: next as number[] } : null);
  };

  const pickRight = (r: number) => {
    if (activeLeft == null) return;
    const next = matches.map((m) => (m === r ? null : m));
    next[activeLeft] = r;
    update(next);
    const firstFree = next.findIndex((m) => m == null);
    setActiveLeft(firstFree >= 0 ? firstFree : null);
  };

  const showResult = locked && !!result;

  return (
    <View style={{ gap: Space.md }}>
      <Txt tone="inkSoft">{ex.instruction ?? 'Associe chaque mot à sa traduction.'}</Txt>
      <View style={{ flexDirection: 'row', gap: Space.sm }}>
        <View style={{ flex: 1, gap: Space.sm }}>
          {ex.pairs.map(([left], i) => {
            const m = matches[i];
            const state = showResult
              ? m === i
                ? 'correct'
                : 'wrong'
              : activeLeft === i
                ? 'selected'
                : m != null
                  ? 'muted'
                  : 'idle';
            return (
              <Choice
                key={i}
                label={m != null && !showResult ? `${left}  →  ${ex.pairs[m][1]}` : left}
                state={state}
                disabled={locked}
                onPress={() => {
                  if (m != null) update(matches.map((x, k) => (k === i ? null : x)));
                  setActiveLeft(i);
                }}
              />
            );
          })}
        </View>
        <View style={{ flex: 1, gap: Space.sm }}>
          {rightOrder.map((r) => {
            const used = matches.includes(r);
            return (
              <Choice
                key={r}
                label={ex.pairs[r][1]}
                state={showResult ? 'muted' : used ? 'muted' : 'idle'}
                disabled={locked || activeLeft == null}
                onPress={() => pickRight(r)}
              />
            );
          })}
        </View>
      </View>
      {showResult && result.score < 1 ? (
        <View style={{ gap: 2 }}>
          {ex.pairs.map(([a, b], i) => (
            <Txt key={i} size={14} tone={matches[i] === i ? 'green' : 'red'}>
              {a} = {b}
            </Txt>
          ))}
        </View>
      ) : null}
    </View>
  );
}
