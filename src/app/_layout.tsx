import { Nunito_400Regular, Nunito_700Bold, Nunito_800ExtraBold } from '@expo-google-fonts/nunito';
import { PatrickHand_400Regular } from '@expo-google-fonts/patrick-hand';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useSyncExternalStore } from 'react';
import { useColorScheme } from 'react-native';

import { useProgress } from '@/store/progress';
import { Font, useColors } from '@/theme';

SplashScreen.preventAutoHideAsync();

function useHydrated() {
  return useSyncExternalStore(
    (cb) => useProgress.persist.onFinishHydration(cb),
    () => useProgress.persist.hasHydrated(),
  );
}

export default function RootLayout() {
  const scheme = useColorScheme();
  const c = useColors();
  const [fontsLoaded, fontError] = useFonts({
    PatrickHand_400Regular,
    Nunito_400Regular,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });
  const hydrated = useHydrated();
  const ready = (fontsLoaded || !!fontError) && hydrated;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider
      value={{
        ...base,
        colors: { ...base.colors, background: c.paper, card: c.paper, text: c.ink, primary: c.green, border: c.border },
      }}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.paper },
          headerTintColor: c.ink,
          headerTitleStyle: { fontFamily: Font.hand, fontSize: 24 },
          headerShadowVisible: false,
          headerBackTitle: 'Retour',
          contentStyle: { backgroundColor: c.paper },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="unita/[id]" options={{ title: '' }} />
        <Stack.Screen name="lezione/[id]" options={{ title: 'Lezione' }} />
        <Stack.Screen name="esercizi/[id]" options={{ title: 'Esercizi', gestureEnabled: false }} />
        <Stack.Screen name="verifica/[id]" options={{ title: 'Verifica', gestureEnabled: false }} />
        <Stack.Screen name="fiche/[id]" options={{ title: 'Scheda di ripasso' }} />
        <Stack.Screen name="impostazioni" options={{ title: 'Impostazioni' }} />
      </Stack>
    </ThemeProvider>
  );
}
