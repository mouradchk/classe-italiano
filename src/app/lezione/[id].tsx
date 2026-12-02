import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { Block } from '@/components/lesson/Blocks';
import { Button } from '@/components/ui/Button';
import { Hand, NotebookPage, Txt } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/Screen';
import { getLesson, lessonCardIds } from '@/content';
import { useProgress } from '@/store/progress';
import { Space } from '@/theme';

export default function LezioneScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const found = getLesson(id);
  const markLessonRead = useProgress((s) => s.markLessonRead);
  const done = useProgress((s) => !!s.practice[id]);

  useEffect(() => {
    if (found) markLessonRead(found.lesson.id, lessonCardIds(found.unit, found.lesson));
  }, [found, markLessonRead]);

  if (!found) return null;
  const { unit, lesson, index } = found;

  return (
    <Screen
      footer={
        <Button
          label={done ? 'Refaire les exercices' : 'Faire les exercices'}
          icon="✍️"
          onPress={() => router.push(`/esercizi/${lesson.id}?mode=practice`)}
        />
      }>
      <Stack.Screen options={{ title: `Unità ${unit.number} · Lezione ${index + 1}` }} />
      <NotebookPage style={{ gap: Space.lg }}>
        <View>
          <Txt size={13} bold tone="red">
            {new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}
          </Txt>
          <Hand size={40}>{lesson.title}</Hand>
          <Txt tone="inkSoft" bold>
            {lesson.subtitle}
          </Txt>
        </View>
        {lesson.blocks.map((b, i) => (
          <Block key={i} block={b} unit={unit} />
        ))}
        <Txt tone="inkSoft" size={14} style={{ textAlign: 'center' }}>
          💡 Touche un mot ou une phrase en italien pour l&apos;écouter.
        </Txt>
      </NotebookPage>
    </Screen>
  );
}
