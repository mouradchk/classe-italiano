/**
 * Répétition espacée (SM-2 simplifié) pour les fiches de vocabulaire et de
 * conjugaison. Les dates sont des jours locaux au format AAAA-MM-JJ.
 */
export type Rating = 'again' | 'hard' | 'good' | 'easy';

export type Card = {
  id: string;
  ease: number;
  /** Intervalle actuel en jours. */
  interval: number;
  reps: number;
  lapses: number;
  due: string;
};

export const MIN_EASE = 1.3;

export function toDay(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return toDay(new Date(y, m - 1, d + n));
}

export function newCard(id: string, today: string): Card {
  return { id, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: today };
}

export function isDue(card: Card, today: string): boolean {
  return card.due <= today;
}

export function review(card: Card, rating: Rating, today: string): Card {
  if (rating === 'again') {
    return {
      ...card,
      reps: 0,
      lapses: card.lapses + 1,
      interval: 0,
      ease: Math.max(MIN_EASE, card.ease - 0.2),
      due: today, // à revoir dans la même séance
    };
  }

  const ease = Math.max(
    MIN_EASE,
    card.ease + (rating === 'hard' ? -0.15 : rating === 'easy' ? 0.15 : 0),
  );

  let interval: number;
  if (card.reps === 0) interval = rating === 'easy' ? 3 : 1;
  else if (card.reps === 1) interval = rating === 'hard' ? 2 : rating === 'easy' ? 6 : 4;
  else {
    const factor = rating === 'hard' ? 1.2 : rating === 'easy' ? ease * 1.3 : ease;
    interval = Math.max(card.interval + 1, Math.round(card.interval * factor));
  }

  return { ...card, ease, interval, reps: card.reps + 1, due: addDays(today, interval) };
}

/** Prochaine échéance lisible (« demain », « dans 4 jours »). */
export function describeInterval(days: number): string {
  if (days <= 0) return "aujourd'hui";
  if (days === 1) return 'demain';
  if (days < 30) return `dans ${days} jours`;
  const months = Math.round(days / 30);
  return `dans ${months} mois`;
}
