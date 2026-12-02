import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';

import { Font, Radius, Space, useColors, type Palette } from '@/theme';

type Tone = keyof Palette;

/** Craie jaune pour l'italique sur le tableau noir (lisible dans les deux thèmes). */
const CHALK_YELLOW = '#FFE08A';

export function Txt({
  style,
  tone = 'ink',
  bold,
  size = 16,
  ...rest
}: TextProps & { tone?: Tone; bold?: boolean | 'black'; size?: number }) {
  const c = useColors();
  return (
    <Text
      style={[
        {
          color: c[tone],
          fontFamily: bold === 'black' ? Font.bodyBlack : bold ? Font.bodyBold : Font.body,
          fontSize: size,
          lineHeight: Math.round(size * 1.45),
        },
        style,
      ]}
      {...rest}
    />
  );
}

/** Titre manuscrit, comme écrit à la main dans le cahier. */
export function Hand({ style, tone = 'ink', size = 28, ...rest }: TextProps & { tone?: Tone; size?: number }) {
  const c = useColors();
  return (
    <Text
      accessibilityRole="header"
      style={[{ color: c[tone], fontFamily: Font.hand, fontSize: size, lineHeight: Math.round(size * 1.2) }, style]}
      {...rest}
    />
  );
}

/** Texte avec **gras** et *italique*. */
export function Rich({
  children,
  size = 16,
  tone = 'ink',
  style,
}: {
  children: string;
  size?: number;
  tone?: Tone;
  style?: StyleProp<TextStyle>;
}) {
  const c = useColors();
  const parts = children.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return (
    <Txt size={size} tone={tone} style={style}>
      {parts.map((p, i) =>
        p.startsWith('**') ? (
          <Text key={i} style={{ fontFamily: Font.bodyBlack, color: c[tone] }}>
            {p.slice(2, -2)}
          </Text>
        ) : p.startsWith('*') ? (
          <Text key={i} style={{ fontStyle: 'italic', color: tone === 'chalk' ? CHALK_YELLOW : c.blue }}>
            {p.slice(1, -1)}
          </Text>
        ) : (
          p
        ),
      )}
    </Txt>
  );
}

export function Card({
  children,
  style,
  tone = 'card',
  border = 'border',
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: Tone;
  border?: Tone;
}) {
  const c = useColors();
  return (
    <View style={[styles.card, { backgroundColor: c[tone], borderColor: c[border] }, style]}>{children}</View>
  );
}

/** Page de cahier à petits carreaux avec marge rouge. */
export function NotebookPage({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const step = 22;
  return (
    <View
      style={[styles.card, { backgroundColor: c.card, borderColor: c.border, paddingLeft: Space.lg + 8 }, style]}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {Array.from({ length: Math.ceil(size.h / step) }, (_, i) => (
          <View key={`h${i}`} style={[styles.hLine, { top: i * step, backgroundColor: c.grid }]} />
        ))}
        {Array.from({ length: Math.ceil(size.w / step) }, (_, i) => (
          <View key={`v${i}`} style={[styles.vLine, { left: i * step, backgroundColor: c.grid }]} />
        ))}
        <View style={[styles.vLine, { left: Space.lg - 2, width: 2, backgroundColor: c.margin }]} />
      </View>
      {children}
    </View>
  );
}

/** Tableau noir pour les encadrés de règle. */
export function Blackboard({ title, children }: { title?: string; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={[styles.board, { backgroundColor: c.board }]}>
      {title ? (
        <Hand tone="chalk" size={24} style={{ marginBottom: Space.xs }}>
          {title}
        </Hand>
      ) : null}
      {children}
    </View>
  );
}

export function Pill({ label, tone = 'blue' }: { label: string; tone?: 'blue' | 'green' | 'red' | 'amber' }) {
  const c = useColors();
  const bg = { blue: c.blueSoft, green: c.greenSoft, red: c.redSoft, amber: c.amberSoft }[tone];
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Txt size={12} bold tone={tone}>
        {label}
      </Txt>
    </View>
  );
}

export function ProgressBar({ value, tone = 'green' }: { value: number; tone?: Tone }) {
  const c = useColors();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      style={[styles.track, { backgroundColor: c.grid }]}>
      <View style={[styles.fill, { width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: c[tone] }]} />
    </View>
  );
}

export function SectionTitle({ children, right }: { children: string; right?: ReactNode }) {
  return (
    <View style={styles.section}>
      <Hand size={24}>{children}</Hand>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Space.md,
    overflow: 'hidden',
  },
  hLine: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth },
  vLine: { position: 'absolute', top: 0, bottom: 0, width: StyleSheet.hairlineWidth },
  board: {
    borderRadius: Radius.md,
    padding: Space.md,
    borderWidth: 6,
    borderColor: '#8B5E3C',
  },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 2, alignSelf: 'flex-start' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Space.lg,
    marginBottom: Space.sm,
  },
});
