import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { speakItalian } from '@/audio/speak';
import { Font, Radius, Space, useColors } from '@/theme';

import { Txt } from './primitives';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  style,
  icon,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  icon?: string;
}) {
  const c = useColors();
  const bg = { primary: c.green, secondary: c.card, ghost: 'transparent', danger: c.red }[variant];
  const fg = variant === 'primary' || variant === 'danger' ? '#FFFFFF' : variant === 'ghost' ? c.blue : c.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: bg,
          borderColor: variant === 'secondary' ? c.border : 'transparent',
          opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}>
      <Txt bold="black" size={16} style={{ color: fg, fontFamily: Font.bodyBlack, textAlign: 'center' }}>
        {icon ? `${icon}  ` : ''}
        {label}
      </Txt>
    </Pressable>
  );
}

/** Petit bouton haut-parleur qui lit un texte italien. */
export function SpeakButton({ text, slow, size = 40 }: { text: string; slow?: boolean; size?: number }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={slow ? `Écouter lentement : ${text}` : `Écouter : ${text}`}
      hitSlop={8}
      onPress={() => speakItalian(text, { slow })}
      style={({ pressed }) => [
        styles.speak,
        { width: size, height: size, backgroundColor: c.blueSoft, opacity: pressed ? 0.7 : 1 },
      ]}>
      <Txt size={size * 0.45}>{slow ? '🐢' : '🔊'}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: Radius.md,
    paddingVertical: 14,
    paddingHorizontal: Space.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speak: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
});
