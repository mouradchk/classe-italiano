import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Card, Hand, Pill, Txt } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/Screen';
import { getUnit, testIdOf } from '@/content';
import { bestGrade, isLessonDone, isLessonUnlocked, isTestUnlocked } from '@/engine/progression';
import { formatGrade } from '@/engine/scoring';
import { useProgress } from '@/store/progress';
import { Space, useColors } from '@/theme';

function Row({
  emoji,
  title,
  subtitle,
  right,
  disabled,
  onPress,
}: {
  emoji: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({ opacity: disabled ? 0.45 : pressed ? 0.8 : 1 })}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
        <Txt size={26}>{emoji}</Txt>
        <View style={{ flex: 1 }}>
          <Txt bold size={17}>
            {title}
          </Txt>
          {subtitle ? (
            <Txt size={13} tone="inkSoft">
              {subtitle}
            </Txt>
          ) : null}
        </View>
        {right}
      </Card>
    </Pressable>
  );
}

export default function UnitaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const unit = getUnit(id);
  const p = useProgress();
  const c = useColors();
  if (!unit) return null;
  const best = bestGrade(p, testIdOf(unit));
  const testOpen = isTestUnlocked(p, unit);

  return (
    <Screen>
      <Stack.Screen options={{ title: `Unità ${unit.number}` }} />
      <View style={{ alignItems: 'center', gap: Space.xs }}>
        <Txt size={48}>{unit.emoji}</Txt>
        <Hand size={38}>{unit.title}</Hand>
        <Txt tone="inkSoft">{unit.subtitle}</Txt>
      </View>

      <Card tone="blueSoft" border="blueSoft" style={{ gap: 4 }}>
        <Txt bold tone="blue">
          🎯 Objectifs de l&apos;unité
        </Txt>
        {unit.objectives.map((o) => (
          <Txt key={o} size={15}>
            • {o}
          </Txt>
        ))}
      </Card>

      <Hand size={24}>Lezioni</Hand>
      {unit.lessons.map((l, i) => {
        const unlocked = isLessonUnlocked(p, unit, i);
        const done = isLessonDone(p, l);
        const hw = p.homework[l.id];
        return (
          <View key={l.id} style={{ gap: Space.xs }}>
            <Row
              emoji={done ? '✅' : unlocked ? '📖' : '🔒'}
              title={`${i + 1}. ${l.title}`}
              subtitle={l.subtitle}
              disabled={!unlocked}
              onPress={() => router.push(`/lezione/${l.id}`)}
              right={done ? <Pill label={`${formatGrade(p.practice[l.id].best)}/20`} tone="green" /> : null}
            />
            {done ? (
              <Pressable onPress={() => router.push(`/esercizi/${l.id}?mode=homework`)} style={{ marginLeft: Space.xl }}>
                <Txt size={14} tone={hw ? 'green' : 'blue'} bold>
                  {hw ? `✏️ Devoirs rendus — ${formatGrade(hw.grade)}/20 (refaire)` : '✏️ Faire les devoirs →'}
                </Txt>
              </Pressable>
            ) : null}
          </View>
        );
      })}

      <Hand size={24}>Verifica</Hand>
      <Row
        emoji={best != null && best >= 10 ? '🏅' : testOpen ? '✍️' : '🔒'}
        title={`Interrogazione — Unità ${unit.number}`}
        subtitle={testOpen ? `${unit.test.length} questions · noté sur 20 · sans aide` : 'Termine toutes les leçons pour débloquer le contrôle'}
        disabled={!testOpen}
        onPress={() => router.push(`/verifica/${testIdOf(unit)}`)}
        right={best != null ? <Txt bold size={18} style={{ color: best >= 10 ? c.green : c.red }}>{formatGrade(best)}/20</Txt> : null}
      />
      <Row emoji="🗒️" title="Scheda di ripasso" subtitle="Fiche de révision : grammaire, conjugaisons, vocabulaire" onPress={() => router.push(`/fiche/${unit.id}`)} />
    </Screen>
  );
}
