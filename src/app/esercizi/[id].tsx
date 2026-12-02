import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Results } from '@/components/exercises/Results';
import { Runner, type RunItem } from '@/components/exercises/Runner';
import { shuffle } from '@/components/exercises/inputs';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Txt } from '@/components/ui/primitives';
import { getAssessment, getLesson, remedialSet } from '@/content';
import type { Exercise } from '@/content/types';
import { lastAttempt } from '@/engine/progression';
import { computeGrade } from '@/engine/scoring';
import { useProgress } from '@/store/progress';
import { Space } from '@/theme';

type Mode = 'practice' | 'homework' | 'remedial';

const TITLES: Record<Mode, string> = { practice: 'Esercizi', homework: 'Compiti', remedial: 'Recupero' };

/**
 * Séries d'exercices avec correction immédiate :
 * - practice : exercices de la leçon ;
 * - homework : devoirs de la leçon ;
 * - remedial : rattrapage après un contrôle raté (id = id du contrôle).
 */
export default function EserciziScreen() {
  const { id, mode = 'practice' } = useLocalSearchParams<{ id: string; mode?: Mode }>();
  const recordPractice = useProgress((s) => s.recordPractice);
  const recordHomework = useProgress((s) => s.recordHomework);
  const [items, setItems] = useState<RunItem[] | null>(null);
  const [round, setRound] = useState(0);

  const exercises: Exercise[] = useMemo(() => {
    if (mode === 'remedial') {
      const a = getAssessment(id);
      if (!a) return [];
      const mistakes = lastAttempt(useProgress.getState(), id)?.mistakes ?? [];
      return shuffle(remedialSet(a, mistakes));
    }
    const found = getLesson(id);
    if (!found) return [];
    return mode === 'homework' ? found.lesson.homework : found.lesson.exercises;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, mode, round]);

  if (!exercises.length) return null;

  const finish = (done: RunItem[]) => {
    const g = computeGrade(done);
    if (mode === 'practice') recordPractice(id, g.grade);
    if (mode === 'homework') recordHomework(id, g.grade);
    setItems(done);
  };

  if (items) {
    const g = computeGrade(items);
    const assessment = mode === 'remedial' ? getAssessment(id) : undefined;
    return (
      <Screen
        footer={
          <View style={{ gap: Space.sm }}>
            {assessment ? (
              <Button label="Retenter le contrôle" onPress={() => router.replace(`/verifica/${assessment.id}`)} />
            ) : null}
            {mode === 'practice' ? (
              <Button label="Faire les devoirs" icon="✏️" onPress={() => router.replace(`/esercizi/${id}?mode=homework`)} />
            ) : null}
            <View style={{ flexDirection: 'row', gap: Space.sm }}>
              <Button
                label="Recommencer"
                variant="secondary"
                style={{ flex: 1 }}
                onPress={() => {
                  setItems(null);
                  setRound(round + 1);
                }}
              />
              <Button label="Terminer" variant="secondary" style={{ flex: 1 }} onPress={() => router.back()} />
            </View>
          </View>
        }>
        <Stack.Screen options={{ title: TITLES[mode] }} />
        <Results grade={g} items={items} showCopy={false} />
        {mode === 'practice' ? (
          <Txt tone="inkSoft" style={{ textAlign: 'center' }}>
            La leçon est terminée ! Les devoirs sont maintenant dans ton cartable, et les nouveaux mots dans tes fiches de
            révision.
          </Txt>
        ) : null}
      </Screen>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: TITLES[mode] }} />
      <Runner key={round} exercises={exercises} mode="practice" onFinish={finish} />
    </>
  );
}
