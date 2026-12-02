import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { formatGrade, PASS_MARK } from '@/engine/scoring';
import { Font, useColors } from '@/theme';

/** Note entourée au stylo rouge (ou vert), avec un petit effet « tampon ». */
export function GradeStamp({ grade, size = 120, animate = false }: { grade: number | null; size?: number; animate?: boolean }) {
  const c = useColors();
  const [scale] = useState(() => new Animated.Value(animate ? 2.2 : 1));
  const [opacity] = useState(() => new Animated.Value(animate ? 0 : 1));

  useEffect(() => {
    if (!animate) return;
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();
  }, [animate, opacity, scale]);

  const color = grade == null ? c.inkFaint : grade >= PASS_MARK ? c.green : c.red;
  return (
    <Animated.View
      accessibilityLabel={grade == null ? 'Pas encore de note' : `Note : ${formatGrade(grade)} sur 20`}
      style={[
        styles.stamp,
        {
          width: size,
          height: size * 0.82,
          borderColor: color,
          transform: [{ rotate: '-6deg' }, { scale }],
          opacity,
        },
      ]}>
      <View style={styles.row}>
        <Animated.Text style={{ fontFamily: Font.hand, fontSize: size * 0.42, color }}>{formatGrade(grade)}</Animated.Text>
        <Animated.Text style={{ fontFamily: Font.hand, fontSize: size * 0.2, color, marginLeft: 2 }}>/20</Animated.Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stamp: {
    borderWidth: 3,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'baseline' },
});
