import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { GradeStamp } from '@/components/ui/GradeStamp';
import { Blackboard, Card, Hand, SectionTitle, Txt } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/Screen';
import { EXAMS, UNITS, getAssessment, testIdOf } from '@/content';
import { dueCardIds, homeworkDue, nextStep, remediationDue, streak } from '@/engine/progression';
import { appreciation } from '@/engine/scoring';
import { toDay } from '@/engine/srs';
import { useProgress } from '@/store/progress';
import { Space, useColors } from '@/theme';

function greeting() {
  const h = new Date().getHours();
  return h < 5 || h >= 17 ? 'Buonasera' : 'Buongiorno';
}

function TodoRow({ emoji, title, subtitle, onPress }: { emoji: string; title: string; subtitle: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.md,
        paddingVertical: Space.sm,
        borderBottomWidth: 1,
        borderBottomColor: c.grid,
        opacity: pressed ? 0.7 : 1,
      })}>
      <Txt size={24}>{emoji}</Txt>
      <View style={{ flex: 1 }}>
        <Txt bold>{title}</Txt>
        <Txt size={13} tone="inkSoft">
          {subtitle}
        </Txt>
      </View>
      <Txt tone="inkFaint" size={20}>
        ›
      </Txt>
    </Pressable>
  );
}

export default function Zaino() {
  const p = useProgress();
  const today = toDay();
  const step = nextStep(p);
  const homework = homeworkDue(p);
  const cards = dueCardIds(p, today);
  const remediation = remediationDue(p);
  const days = streak(p.studyDays, today);

  const allAttempts = Object.entries(p.attempts)
    .flatMap(([id, list]) => list.map((a) => ({ id, ...a })))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  const last = allAttempts[allAttempts.length - 1];
  const lastTitle = last ? getAssessment(last.id)?.title : undefined;

  const todoCount = homework.length + (cards.length ? 1 : 0) + remediation.length;

  return (
    <Screen>
      <View>
        <Hand size={34}>
          {greeting()}
          {p.settings.studentName ? `, ${p.settings.studentName}` : ''}!
        </Hand>
        <Txt tone="inkSoft">
          {days > 0 ? `🔥 ${days} jour${days > 1 ? 's' : ''} de travail d'affilée` : 'Prêt(e) pour la leçon du jour ?'}
        </Txt>
      </View>

      {step.kind === 'lesson' ? (
        <Blackboard title={step.index === 0 && !p.lessonsRead[step.lesson.id] ? 'Nuova lezione' : 'Prossima lezione'}>
          <Txt tone="chalk" size={14}>
            Unità {step.unit.number} · {step.unit.title} — Lezione {step.index + 1}/{step.unit.lessons.length}
          </Txt>
          <Hand tone="chalk" size={30}>
            {step.lesson.title}
          </Hand>
          <Txt tone="chalk" style={{ marginBottom: Space.md }}>
            {step.lesson.subtitle}
          </Txt>
          <Button
            label={p.lessonsRead[step.lesson.id] ? 'Continuer la leçon' : 'Commencer la leçon'}
            onPress={() => router.push(`/lezione/${step.lesson.id}`)}
          />
        </Blackboard>
      ) : step.kind === 'test' ? (
        <Blackboard title={step.failed ? 'Rattrapage' : 'Interrogazione!'}>
          <Txt tone="chalk" style={{ marginBottom: Space.md }}>
            {step.failed
              ? `Tu n'as pas encore validé l'unité ${step.unit.number}. Fais les exercices de rattrapage, puis retente le contrôle.`
              : `Toutes les leçons de l'unité ${step.unit.number} sont faites. C'est l'heure du contrôle !`}
          </Txt>
          <Button label="Passer le contrôle" onPress={() => router.push(`/verifica/${testIdOf(step.unit)}`)} />
        </Blackboard>
      ) : step.kind === 'exam' ? (
        <Blackboard title="Esame di fine trimestre">
          <Txt tone="chalk" style={{ marginBottom: Space.md }}>
            {step.exam.title} : bilan des unités {step.exam.fromUnit} à {step.exam.afterUnit}.
          </Txt>
          <Button label="Passer l'examen" onPress={() => router.push(`/verifica/${step.exam.id}`)} />
        </Blackboard>
      ) : (
        <Blackboard title="Complimenti! 🎓">
          <Txt tone="chalk">
            Tu as terminé tout le programme disponible ({UNITS.length} unités, {EXAMS.length} examens). Continue tes révisions
            chaque jour !
          </Txt>
        </Blackboard>
      )}

      <SectionTitle>{`Compiti per oggi${todoCount ? ` (${todoCount})` : ''}`}</SectionTitle>
      <Card style={{ paddingVertical: Space.xs }}>
        {todoCount === 0 ? (
          <Txt tone="inkSoft" style={{ paddingVertical: Space.sm }}>
            ✅ Rien à faire pour l&apos;instant. Avance dans le programme !
          </Txt>
        ) : null}
        {remediation.map(({ unit, assessment }) => (
          <TodoRow
            key={assessment.id}
            emoji="🩹"
            title={`Rattrapage — Unità ${unit.number}`}
            subtitle="Exercices ciblés sur tes erreurs"
            onPress={() => router.push(`/esercizi/${assessment.id}?mode=remedial`)}
          />
        ))}
        {homework.map(({ unit, lesson }) => (
          <TodoRow
            key={lesson.id}
            emoji="✏️"
            title={`Devoirs : ${lesson.title}`}
            subtitle={`Unità ${unit.number} · ${lesson.homework.length} exercices`}
            onPress={() => router.push(`/esercizi/${lesson.id}?mode=homework`)}
          />
        ))}
        {cards.length ? (
          <TodoRow
            emoji="🗂️"
            title={`Réviser ${cards.length} fiche${cards.length > 1 ? 's' : ''}`}
            subtitle="Vocabulaire et conjugaisons à revoir aujourd'hui"
            onPress={() => router.push('/ripasso')}
          />
        ) : null}
      </Card>

      {last ? (
        <>
          <SectionTitle>Ultimo voto</SectionTitle>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
            <GradeStamp grade={last.grade} size={84} />
            <View style={{ flex: 1 }}>
              <Txt bold>{lastTitle}</Txt>
              <Txt tone="inkSoft">{appreciation(last.grade).label}</Txt>
            </View>
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
