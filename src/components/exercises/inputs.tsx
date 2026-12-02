import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';

import { Txt } from '@/components/ui/primitives';
import { Font, Radius, Space, useColors } from '@/theme';

const ACCENTS = ['à', 'è', 'é', 'ì', 'ò', 'ù'];

/**
 * Champ de saisie pour l'italien, avec une barre de lettres accentuées
 * insérées à la position du curseur.
 */
export function ItalianInput({
  value,
  onChangeText,
  placeholder,
  editable = true,
  multiline,
  style,
  autoFocus,
  accessibilityLabel,
  compact,
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  editable?: boolean;
  multiline?: boolean;
  style?: StyleProp<ViewStyle>;
  autoFocus?: boolean;
  accessibilityLabel?: string;
  /** Champ court (texte à trous, conjugaison) : barre d'accents seulement au focus. */
  compact?: boolean;
}) {
  const c = useColors();
  const sel = useRef({ start: value.length, end: value.length });
  const [focused, setFocused] = useState(false);
  const showAccents = editable && (!compact || focused);

  const insert = (ch: string) => {
    const { start, end } = sel.current;
    const next = value.slice(0, start) + ch + value.slice(end);
    sel.current = { start: start + 1, end: start + 1 };
    onChangeText(next);
  };

  return (
    <View style={style}>
      <TextInput
        value={value}
        onChangeText={(t) => {
          sel.current = { start: t.length, end: t.length };
          onChangeText(t);
        }}
        onSelectionChange={(e) => (sel.current = e.nativeEvent.selection)}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        placeholder={placeholder}
        placeholderTextColor={c.inkFaint}
        editable={editable}
        multiline={multiline}
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        accessibilityLabel={accessibilityLabel ?? placeholder}
        style={[
          styles.input,
          compact && styles.compact,
          {
            color: c.blue,
            borderColor: focused ? c.blue : c.border,
            backgroundColor: editable ? c.card : c.paper,
          },
        ]}
      />
      {showAccents ? (
        <View style={styles.accents}>
          {ACCENTS.map((a) => (
            <Pressable
              key={a}
              accessibilityRole="button"
              accessibilityLabel={`Insérer ${a}`}
              onPress={() => insert(a)}
              style={({ pressed }) => [styles.accent, { borderColor: c.border, backgroundColor: pressed ? c.blueSoft : c.card }]}>
              <Txt bold size={16}>
                {a}
              </Txt>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** Choix en forme de grosse étiquette (QCM, étiquettes). */
export function Choice({
  label,
  onPress,
  state = 'idle',
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  state?: 'idle' | 'selected' | 'correct' | 'wrong' | 'muted';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  const palette = {
    idle: { bg: c.card, border: c.border, fg: c.ink },
    selected: { bg: c.blueSoft, border: c.blue, fg: c.blue },
    correct: { bg: c.greenSoft, border: c.green, fg: c.green },
    wrong: { bg: c.redSoft, border: c.red, fg: c.red },
    muted: { bg: c.paper, border: c.border, fg: c.inkFaint },
  }[state];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: state === 'selected', disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        { backgroundColor: palette.bg, borderColor: palette.border, opacity: pressed ? 0.85 : 1 },
        style,
      ]}>
      <Txt bold size={17} style={{ color: palette.fg }}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Banque de mots : l'élève compose une phrase en touchant les mots. */
export function WordBank({
  words,
  picked,
  onPick,
  onUnpick,
  locked,
}: {
  words: string[];
  /** Indices (dans `words`) choisis, dans l'ordre. */
  picked: number[];
  onPick: (i: number) => void;
  onUnpick: (pos: number) => void;
  locked: boolean;
}) {
  const c = useColors();
  return (
    <View style={{ gap: Space.md }}>
      <View style={[styles.line, { borderBottomColor: c.blue }]}>
        {picked.length === 0 ? (
          <Txt tone="inkFaint" size={15}>
            Touche les mots dans l&apos;ordre…
          </Txt>
        ) : (
          picked.map((wi, pos) => (
            <Pressable
              key={`${wi}-${pos}`}
              disabled={locked}
              onPress={() => onUnpick(pos)}
              accessibilityLabel={`Retirer ${words[wi]}`}
              style={[styles.token, { backgroundColor: c.blueSoft, borderColor: c.blue }]}>
              <Txt bold tone="blue">
                {words[wi]}
              </Txt>
            </Pressable>
          ))
        )}
      </View>
      <View style={styles.bank}>
        {words.map((w, i) => {
          const used = picked.includes(i);
          return (
            <Pressable
              key={`${w}-${i}`}
              disabled={locked || used}
              onPress={() => onPick(i)}
              accessibilityLabel={`Ajouter ${w}`}
              style={[
                styles.token,
                { backgroundColor: used ? c.paper : c.card, borderColor: c.border, opacity: used ? 0.35 : 1 },
              ]}>
              <Txt bold>{w}</Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Mélange en s'assurant que l'ordre change (si possible). */
export function shuffleDifferent<T>(arr: T[]): T[] {
  if (arr.length < 2) return arr;
  for (let k = 0; k < 10; k++) {
    const s = shuffle(arr);
    if (s.some((x, i) => x !== arr[i])) return s;
  }
  return [...arr].reverse();
}

const styles = StyleSheet.create({
  input: {
    fontFamily: Font.bodyBold,
    fontSize: 18,
    borderWidth: 1.5,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 48,
  },
  compact: { minHeight: 40, paddingVertical: 6, fontSize: 17 },
  accents: { flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  accent: {
    minWidth: 40,
    height: 36,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choice: {
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingVertical: 14,
    paddingHorizontal: Space.md,
  },
  line: {
    minHeight: 56,
    borderBottomWidth: 2,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
    paddingBottom: 6,
  },
  bank: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  token: { borderWidth: 1.5, borderRadius: Radius.sm, paddingHorizontal: 12, paddingVertical: 8 },
});
