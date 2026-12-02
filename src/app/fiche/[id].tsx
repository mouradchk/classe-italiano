import { Stack, useLocalSearchParams } from 'expo-router';

import { VerbTable, VocabRow } from '@/components/lesson/Blocks';
import { Blackboard, Card, Hand, Rich } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/Screen';
import { getUnit } from '@/content';
import { Space } from '@/theme';

/** Fiche de révision d'une unité. */
export default function FicheScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const unit = getUnit(id);
  if (!unit) return null;
  return (
    <Screen>
      <Stack.Screen options={{ title: `Scheda · Unità ${unit.number}` }} />
      <Hand size={34}>
        {unit.emoji} {unit.title}
      </Hand>
      <Blackboard title="Da ricordare">
        {unit.summary.map((s) => (
          <Rich key={s} tone="chalk" size={15} style={{ marginBottom: Space.xs }}>
            {`• ${s}`}
          </Rich>
        ))}
      </Blackboard>
      {unit.verbs.length ? <Hand size={26}>Coniugazioni</Hand> : null}
      {unit.verbs.map((v) => (
        <VerbTable key={v.id} verb={v} />
      ))}
      <Hand size={26}>Vocabolario</Hand>
      <Card style={{ gap: 0 }}>
        {unit.vocab.map((v) => (
          <VocabRow key={v.id} item={v} />
        ))}
      </Card>
    </Screen>
  );
}
