import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { bottomSpace, MAX_WIDTH, Space, useColors } from '@/theme';

/** Écran défilant sur fond « papier », contenu centré et limité en largeur. */
export function Screen({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { backgroundColor: c.paper }]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: footer ? Space.lg : bottomSpace(Space.xl, insets.bottom) }]}>
        <View style={styles.inner}>{children}</View>
      </ScrollView>
      {footer ? (
        <View
          style={[
            styles.footer,
            { backgroundColor: c.paper, borderTopColor: c.border, paddingBottom: bottomSpace(Space.md, insets.bottom) },
          ]}>
          <View style={styles.inner}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: Space.md, paddingTop: Space.md },
  inner: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', gap: Space.md },
  footer: { paddingHorizontal: Space.md, paddingTop: Space.md, borderTopWidth: StyleSheet.hairlineWidth },
});
