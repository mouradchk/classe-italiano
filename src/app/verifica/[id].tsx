import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Results } from '@/components/exercises/Results';
import { Runner, type RunItem } from '@/components/exercises/Runner';
import { Button } from '@/components/ui/Button';
import { Blackboard, Card, Hand, Txt } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/Screen';
import { getAssessment } from '@/content';
import { bestGrade } from '@/engine/progression';
import { computeGrade, formatGrade, isGradable, PASS_MARK, type Grade } from '@/engine/scoring';
import { useProgress } from '@/store/progress';
import { Space } from '@/theme';

/** Interrogazione (fin d'unité) ou esame (fin de trimestre). */
export default function VerificaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const assessment = getAssessment(id);
  const recordAttempt = useProgress((s) => s.recordAttempt);
  const best = useProgress((s) => bestGrade(s, id));
  const [phase, setPhase] = useState<'intro' | 'running' | 'done'>('intro');
  const [result, setResult] = useState<{ grade: Grade; items: RunItem[] } | null>(null);

  if (!assessment) return null;
  const count = assessment.exercises.filter(isGradable).length;

  if (phase === 'intro') {
    return (
      <Screen footer={<Button label="Commencer" icon="✍️" onPress={() => setPhase('running')} />}>
        <Stack.Screen options={{ title: assessment.kind === 'esame' ? 'Esame' : 'Interrogazione' }} />
        <Hand size={36} style={{ textAlign: 'center' }}>
          {assessment.title}
        </Hand>
        <Blackboard title="Le regole">
          <Txt tone="chalk">• {count} questions, notées sur 20.</Txt>
          <Txt tone="chalk">• Pas d&apos;aide ni de correction pendant le contrôle.</Txt>
          <Txt tone="chalk">• Un accent oublié compte pour un demi-point.</Txt>
          <Txt tone="chalk">• Il faut {PASS_MARK}/20 pour valider{assessment.kind === 'interrogazione' ? " l'unité" : ''}.</Txt>
          <Txt tone="chalk">• Tu pourras retenter ta chance autant de fois que nécessaire.</Txt>
        </Blackboard>
        {best != null ? (
          <Card>
            <Txt>
              Ta meilleure note : <Txt bold tone={best >= PASS_MARK ? 'green' : 'red'}>{formatGrade(best)}/20</Txt>
            </Txt>
          </Card>
        ) : null}
        <Txt tone="inkSoft" style={{ textAlign: 'center' }}>
          In bocca al lupo! 🐺 (Bonne chance !)
        </Txt>
      </Screen>
    );
  }

  if (phase === 'running') {
    return (
      <>
        <Stack.Screen options={{ title: assessment.kind === 'esame' ? 'Esame' : 'Interrogazione' }} />
        <Runner
          exercises={assessment.exercises}
          mode="test"
          onFinish={(items) => {
            const grade = computeGrade(items);
            recordAttempt(assessment.id, grade);
            setResult({ grade, items });
            setPhase('done');
          }}
        />
      </>
    );
  }

  const passed = result!.grade.grade >= PASS_MARK;
  return (
    <Screen
      footer={
        <View style={{ gap: Space.sm }}>
          {!passed ? (
            <Button
              label="Exercices de rattrapage"
              icon="🩹"
              onPress={() => router.replace(`/esercizi/${assessment.id}?mode=remedial`)}
            />
          ) : null}
          <Button label="Retour au cartable" variant={passed ? 'primary' : 'secondary'} onPress={() => router.dismissTo('/')} />
        </View>
      }>
      <Stack.Screen options={{ title: 'Correzione' }} />
      <Results grade={result!.grade} items={result!.items} showCopy />
      {passed && assessment.kind === 'interrogazione' ? (
        <Txt tone="green" bold style={{ textAlign: 'center' }}>
          🎉 Unité validée ! L&apos;unité suivante est débloquée.
        </Txt>
      ) : null}
    </Screen>
  );
}
