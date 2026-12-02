import { View } from 'react-native';

import { GradeStamp } from '@/components/ui/GradeStamp';
import { Card, Hand, Rich, Txt } from '@/components/ui/primitives';
import { SKILL_LABELS, type Skill } from '@/content/types';
import { appreciation, formatGrade, isGradable, type Grade } from '@/engine/scoring';
import { Space, useColors } from '@/theme';

import type { RunItem } from './Runner';

/** Bilan : note, appréciation, notes par compétence et copie corrigée. */
export function Results({ grade, items, showCopy }: { grade: Grade; items: RunItem[]; showCopy: boolean }) {
  const c = useColors();
  const app = appreciation(grade.grade);
  const wrong = items.filter((i) => isGradable(i.exercise) && i.result.score < 1);
  return (
    <View style={{ gap: Space.md }}>
      <View style={{ alignItems: 'center', gap: Space.sm, paddingVertical: Space.md }}>
        <GradeStamp grade={grade.grade} animate size={140} />
        <Hand size={34} tone={grade.grade >= 10 ? 'green' : 'red'}>
          {app.label}
        </Hand>
        <Txt tone="inkSoft" style={{ textAlign: 'center' }}>
          {app.comment}
        </Txt>
      </View>

      {Object.keys(grade.bySkill).length > 1 ? (
        <Card style={{ gap: Space.xs }}>
          <Txt bold>Détail par compétence</Txt>
          {(Object.entries(grade.bySkill) as [Skill, number][]).map(([s, g]) => (
            <View key={s} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Txt>{SKILL_LABELS[s]}</Txt>
              <Txt bold tone={g >= 10 ? 'green' : 'red'}>
                {formatGrade(g)}/20
              </Txt>
            </View>
          ))}
        </Card>
      ) : null}

      {showCopy && wrong.length ? (
        <View style={{ gap: Space.sm }}>
          <Hand size={24}>Copie corrigée</Hand>
          {wrong.map(({ exercise, result, given }) => (
            <Card key={exercise.id} style={{ gap: 4, borderLeftWidth: 4, borderLeftColor: result.score > 0 ? c.amber : c.red }}>
              {'prompt' in exercise ? <Rich size={14} tone="inkSoft">{exercise.prompt}</Rich> : null}
              {'source' in exercise ? <Txt size={14} tone="inkSoft">{exercise.source}</Txt> : null}
              {'sentence' in exercise ? <Txt size={14} tone="inkSoft">{exercise.sentence}</Txt> : null}
              {exercise.type === 'dictation' ? <Txt size={14} tone="inkSoft">Dettato</Txt> : null}
              {exercise.type === 'conjugate' ? <Txt size={14} tone="inkSoft">{exercise.verb} ({exercise.tense})</Txt> : null}
              {exercise.type === 'order' ? <Txt size={14} tone="inkSoft">Remettre dans l&apos;ordre</Txt> : null}
              <Txt size={15} style={{ textDecorationLine: 'line-through', color: c.inkFaint }}>
                {given}
              </Txt>
              <Txt size={15} bold tone="red">
                ✎ {result.expected}
              </Txt>
              {result.note ? <Txt size={13} tone="inkSoft">{result.note}</Txt> : null}
              {exercise.explanation ? <Rich size={13} tone="inkSoft">{exercise.explanation}</Rich> : null}
            </Card>
          ))}
        </View>
      ) : null}
    </View>
  );
}
