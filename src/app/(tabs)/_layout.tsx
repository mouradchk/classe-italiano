import { Link } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Platform, Pressable, Text } from 'react-native';

import { bottomSpace, Font, useColors } from '@/theme';

const icon = (emoji: string) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>;
  };

export default function TabsLayout() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: c.paper },
        headerTintColor: c.ink,
        headerTitleStyle: { fontFamily: Font.hand, fontSize: 26 },
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: c.card,
          borderTopColor: c.border,
          // Sur le web, réserve la place de la barre d'accueil de l'iPhone.
          ...(Platform.OS === 'web' && { height: bottomSpace(58, 0), paddingTop: 4, paddingBottom: bottomSpace(4, 0) }),
        },
        tabBarActiveTintColor: c.green,
        tabBarInactiveTintColor: c.inkSoft,
        tabBarLabelStyle: { fontFamily: Font.bodyBold, fontSize: 11 },
        sceneStyle: { backgroundColor: c.paper },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Lo zaino',
          tabBarLabel: 'Cartable',
          tabBarIcon: icon('🎒'),
          headerRight: () => (
            <Link href="/impostazioni" asChild>
              <Pressable accessibilityLabel="Réglages" hitSlop={10} style={{ paddingHorizontal: 16 }}>
                <Text style={{ fontSize: 22 }}>⚙️</Text>
              </Pressable>
            </Link>
          ),
        }}
      />
      <Tabs.Screen name="programma" options={{ title: 'Il programma', tabBarLabel: 'Programme', tabBarIcon: icon('📚') }} />
      <Tabs.Screen name="ripasso" options={{ title: 'Ripasso', tabBarLabel: 'Révisions', tabBarIcon: icon('🗂️') }} />
      <Tabs.Screen name="quaderno" options={{ title: 'Il quaderno', tabBarLabel: 'Cahier', tabBarIcon: icon('📒') }} />
      <Tabs.Screen name="pagella" options={{ title: 'La pagella', tabBarLabel: 'Bulletin', tabBarIcon: icon('📝') }} />
    </Tabs>
  );
}
