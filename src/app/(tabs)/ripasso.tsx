import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { speakItalian } from '@/audio/speak';
import { Button, SpeakButton } from '@/components/ui/Button';
import { Card, Hand, ProgressBar, Txt } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/Screen';
import { getFlashcard, type Flashcard } from '@/content';
import { PERSONS } from '@/content/schema';
import { dueCardIds } from '@/engine/progression';
import { describeInterval, review, toDay, type Rating } from '@/engine/srs';
import { useProgress } from '@/store/progress';
import { Radius, Space, useColors } from '@/theme';

function front(card: Flashcard) {
  if (card.kind === 'vocab') return { hint: 'Comment dit-on en italien ?', text: card.item.fr };
  return { hint: `Conjugue « ${card.verb.inf} » (${card.verb.tense})`, text: PERSONS[card.person] };
}

function back(card: Flashcard) {
  if (card.kind === 'vocab') return { text: card.item.it, extra: card.item.example ? `${card.item.example.it} — ${card.item.example.fr}` : undefined };
  return { text: card.verb.forms[card.person], extra: `${card.verb.inf} : ${card.verb.forms.join(', ')}` };
}

const RATINGS: { rating: Rating; label: string; tone: 'red' | 'amber' | 'green' | 'blue' }[] = [
  { rating: 'again', label: 'Oublié', tone: 'red' },
  { rating: 'hard', label: 'Difficile', tone: 'amber' },
  { rating: 'good', label: 'Bien', tone: 'green' },
  { rating: 'easy', label: 'Facile', tone: 'blue' },
];

export default function Ripasso() {
  const c = useColors();
  const cards = useProgress((s) => s.cards);
  const reviewCard = useProgress((s) => s.reviewCard);
  const today = toDay();
  // file de la séance : figée au démarrage, les cartes oubliées reviennent à la fin
  const [queue, setQueue] = useState<string[] | null>(null);
  const [shown, setShown] = useState(false);
  const [doneCount, setDoneCount] = useState(0);

  const due = dueCardIds({ cards } as never, today);
  const total = Object.keys(cards).length;

  if (!queue || queue.length === 0) {
    const upcoming = Object.values(cards).filter((x) => x.due > today).sort((a, b) => (a.due < b.due ? -1 : 1))[0];
    return (
      <Screen>
        <Card style={{ alignItems: 'center', gap: Space.sm, paddingVertical: Space.xl }}>
          <Txt size={48}>{due.length ? '🗂️' : '🌿'}</Txt>
          <Hand size={30} style={{ textAlign: 'center' }}>
            {queue && doneCount ? 'Ripasso finito!' : due.length ? `${due.length} fiche${due.length > 1 ? 's' : ''} à revoir` : 'Tutto ripassato!'}
          </Hand>
          <Txt tone="inkSoft" style={{ textAlign: 'center' }}>
            {total === 0
              ? 'Les mots et conjugaisons de chaque leçon apparaîtront ici. Commence ta première leçon !'
              : due.length
                ? 'Quelques minutes par jour suffisent pour ne rien oublier.'
                : `Tu connais ${total} fiches. Prochaine révision ${upcoming ? describeInterval(Math.round((new Date(upcoming.due).getTime() - new Date(today).getTime()) / 86400000)) : 'bientôt'}.`}
          </Txt>
          {due.length ? (
            <Button
              label="Commencer la révision"
              onPress={() => {
                setQueue(due.filter((id) => getFlashcard(id)));
                setShown(false);
                setDoneCount(0);
              }}
            />
          ) : null}
        </Card>
        <Txt tone="inkSoft" size={14}>
          Comment ça marche ? Chaque fiche revient de plus en plus tard quand tu la connais (demain, dans 4 jours, dans 10 jours…),
          et dès aujourd&apos;hui si tu l&apos;as oubliée. C&apos;est la répétition espacée.
        </Txt>
      </Screen>
    );
  }

  const card = getFlashcard(queue[0]);
  const state = cards[queue[0]];
  if (!card || !state) return null;
  const f = front(card);
  const b = back(card);

  const rate = (rating: Rating) => {
    reviewCard(card.id, rating);
    setShown(false);
    setDoneCount(doneCount + 1);
    setQueue(rating === 'again' ? [...queue.slice(1), card.id] : queue.slice(1));
  };

  return (
    <Screen
      footer={
        shown ? (
          <View style={{ flexDirection: 'row', gap: Space.xs }}>
            {RATINGS.map((r) => (
              <Pressable
                key={r.rating}
                onPress={() => rate(r.rating)}
                accessibilityRole="button"
                style={({ pressed }) => ({
                  flex: 1,
                  alignItems: 'center',
                  paddingVertical: 10,
                  borderRadius: Radius.md,
                  backgroundColor: c[`${r.tone}Soft` as const],
                  opacity: pressed ? 0.7 : 1,
                })}>
                <Txt bold tone={r.tone}>
                  {r.label}
                </Txt>
                <Txt size={11} tone="inkSoft">
                  {describeInterval(review(state, r.rating, today).interval)}
                </Txt>
              </Pressable>
            ))}
          </View>
        ) : (
          <Button
            label="Voir la réponse"
            onPress={() => {
              setShown(true);
              speakItalian(b.text);
            }}
          />
        )
      }>
      <View style={{ gap: Space.xs }}>
        <Txt size={13} bold tone="inkSoft">
          Encore {queue.length} fiche{queue.length > 1 ? 's' : ''}
        </Txt>
        <ProgressBar value={doneCount / (doneCount + queue.length)} />
      </View>
      <Card style={{ minHeight: 280, alignItems: 'center', justifyContent: 'center', gap: Space.md }}>
        <Txt tone="inkSoft">{f.hint}</Txt>
        <Hand size={38} style={{ textAlign: 'center' }}>
          {f.text}
        </Hand>
        {shown ? (
          <>
            <View style={{ height: 1, alignSelf: 'stretch', backgroundColor: c.grid }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
              <Hand size={38} tone="blue" style={{ textAlign: 'center' }}>
                {b.text}
              </Hand>
              <SpeakButton text={b.text} />
            </View>
            {b.extra ? (
              <Txt tone="inkSoft" size={14} style={{ textAlign: 'center', fontStyle: 'italic' }}>
                {b.extra}
              </Txt>
            ) : null}
          </>
        ) : null}
        <Txt size={12} tone="inkFaint">
          Unità {card.unit.number} · {card.unit.title}
        </Txt>
      </Card>
    </Screen>
  );
}
