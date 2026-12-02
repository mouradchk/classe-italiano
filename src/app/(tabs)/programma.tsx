import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Card, Hand, Pill, ProgressBar, Txt } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/Screen';
import { EXAMS, UNITS, UNITS_PER_TERM, termOf, testIdOf } from '@/content';
import { bestGrade, isExamUnlocked, unitProgress, unitStatus } from '@/engine/progression';
import { formatGrade } from '@/engine/scoring';
import { useProgress } from '@/store/progress';
import { Space, useColors } from '@/theme';

export default function Programma() {
  const p = useProgress();
  const c = useColors();
  const terms = [...new Set(UNITS.map(termOf))];

  return (
    <Screen>
      <Txt tone="inkSoft">
        Niveau A1 · {UNITS.length} unités · {UNITS_PER_TERM} unités par trimestre. Valide chaque unité avec au moins 10/20 à
        l&apos;interrogazione pour débloquer la suivante.
      </Txt>
      {terms.map((term) => (
        <View key={term} style={{ gap: Space.sm }}>
          <Hand size={26} style={{ marginTop: Space.md }}>
            {term === 1 ? '1° trimestre' : `${term}° trimestre`}
          </Hand>
          {UNITS.filter((u) => termOf(u) === term).map((u) => {
            const status = unitStatus(p, u);
            const best = bestGrade(p, testIdOf(u));
            const locked = status === 'locked';
            return (
              <Pressable
                key={u.id}
                disabled={locked}
                accessibilityRole="button"
                accessibilityState={{ disabled: locked }}
                onPress={() => router.push(`/unita/${u.id}`)}
                style={({ pressed }) => ({ opacity: locked ? 0.5 : pressed ? 0.8 : 1 })}>
                <Card style={{ gap: Space.sm, borderLeftWidth: 5, borderLeftColor: status === 'validated' ? c.green : status === 'current' ? c.blue : c.border }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
                    <Txt size={32}>{locked ? '🔒' : u.emoji}</Txt>
                    <View style={{ flex: 1 }}>
                      <Txt size={12} bold tone="inkSoft">
                        UNITÀ {u.number}
                      </Txt>
                      <Hand size={26}>{u.title}</Hand>
                      <Txt size={14} tone="inkSoft">
                        {u.subtitle}
                      </Txt>
                    </View>
                    {best != null ? (
                      <Txt bold size={18} tone={best >= 10 ? 'green' : 'red'}>
                        {formatGrade(best)}/20
                      </Txt>
                    ) : null}
                  </View>
                  {!locked ? <ProgressBar value={unitProgress(p, u)} /> : null}
                </Card>
              </Pressable>
            );
          })}
          {EXAMS.filter((e) => e.term === term).map((e) => {
            const unlocked = isExamUnlocked(p, e);
            const best = bestGrade(p, e.id);
            return (
              <Pressable
                key={e.id}
                disabled={!unlocked}
                onPress={() => router.push(`/verifica/${e.id}`)}
                style={({ pressed }) => ({ opacity: !unlocked ? 0.5 : pressed ? 0.8 : 1 })}>
                <Card tone="amberSoft" border="amber" style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
                  <Txt size={30}>{unlocked ? '🎓' : '🔒'}</Txt>
                  <View style={{ flex: 1 }}>
                    <Hand size={24}>{e.title}</Hand>
                    <Txt size={13} tone="inkSoft">
                      Unités {e.fromUnit} à {e.afterUnit}
                    </Txt>
                  </View>
                  {best != null ? <Pill label={`${formatGrade(best)}/20`} tone={best >= 10 ? 'green' : 'red'} /> : null}
                </Card>
              </Pressable>
            );
          })}
        </View>
      ))}
    </Screen>
  );
}
