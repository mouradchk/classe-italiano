import { useState } from 'react';
import { Alert, Platform, Pressable, Switch, TextInput, View } from 'react-native';

import { speakItalian } from '@/audio/speak';
import { Button } from '@/components/ui/Button';
import { Card, Hand, Txt } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/Screen';
import { syncDailyReminder } from '@/notifications';
import { useProgress } from '@/store/progress';
import { Font, Radius, Space, useColors } from '@/theme';

/** Version publiée et marge du bas mesurée (aide au dépannage). */
function diagnostic(): string {
  const build = process.env.EXPO_PUBLIC_BUILD_ID ?? 'dev';
  if (Platform.OS !== 'web' || typeof document === 'undefined') return `Version ${build}`;
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;padding-bottom:env(safe-area-inset-bottom, 0px)';
  document.body.appendChild(probe);
  const env = parseInt(getComputedStyle(probe).paddingBottom, 10) || 0;
  probe.remove();
  const fallback = getComputedStyle(document.documentElement).getPropertyValue('--home-bar').trim() || '0';
  return `Version ${build} · marge bas ${env} px · secours ${fallback}`;
}

const HOURS = [7, 8, 12, 17, 18, 19, 20, 21];
const RATES = [
  { v: 0.7, l: 'Lente' },
  { v: 0.9, l: 'Normale' },
  { v: 1.05, l: 'Rapide' },
];

export default function Impostazioni() {
  const c = useColors();
  const settings = useProgress((s) => s.settings);
  const update = useProgress((s) => s.updateSettings);
  const reset = useProgress((s) => s.reset);
  const [msg, setMsg] = useState<string | null>(null);

  const setReminder = async (on: boolean, hour = settings.reminderHour) => {
    update({ remindersOn: on, reminderHour: hour, reminderMinute: 0 });
    const ok = await syncDailyReminder(on, hour, 0);
    if (on && !ok) {
      update({ remindersOn: false });
      setMsg(Platform.OS === 'web' ? 'Les rappels ne sont disponibles que sur téléphone.' : 'Autorise les notifications dans les réglages du téléphone.');
    } else setMsg(on ? `Rappel programmé chaque jour à ${hour} h.` : null);
  };

  const confirmReset = () => {
    const doReset = () => {
      reset();
      syncDailyReminder(false, 0, 0);
    };
    if (Platform.OS === 'web') {
      if (window.confirm('Effacer toute ta progression ?')) doReset();
      return;
    }
    Alert.alert('Tout effacer ?', 'Leçons, notes et fiches de révision seront supprimées.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Effacer', style: 'destructive', onPress: doReset },
    ]);
  };

  return (
    <Screen>
      <Card style={{ gap: Space.sm }}>
        <Hand size={24}>Il tuo nome</Hand>
        <TextInput
          value={settings.studentName}
          onChangeText={(t) => update({ studentName: t })}
          placeholder="Ton prénom"
          placeholderTextColor={c.inkFaint}
          style={{ fontFamily: Font.bodyBold, fontSize: 17, color: c.ink, borderWidth: 1, borderColor: c.border, borderRadius: Radius.sm, padding: 10 }}
        />
      </Card>

      <Card style={{ gap: Space.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Hand size={24}>Rappel des devoirs</Hand>
          <Switch value={settings.remindersOn} onValueChange={(v) => setReminder(v)} trackColor={{ true: c.green }} />
        </View>
        <Txt tone="inkSoft" size={14}>
          Une notification chaque jour pour penser à tes devoirs et révisions.
        </Txt>
        {settings.remindersOn ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.xs }}>
            {HOURS.map((h) => (
              <Pressable
                key={h}
                onPress={() => setReminder(true, h)}
                style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: settings.reminderHour === h ? c.green : c.paper, borderWidth: 1, borderColor: c.border }}>
                <Txt bold style={{ color: settings.reminderHour === h ? '#fff' : c.ink }}>
                  {h} h
                </Txt>
              </Pressable>
            ))}
          </View>
        ) : null}
        {msg ? (
          <Txt size={14} tone="blue">
            {msg}
          </Txt>
        ) : null}
      </Card>

      <Card style={{ gap: Space.sm }}>
        <Hand size={24}>Voix italienne</Hand>
        <View style={{ flexDirection: 'row', gap: Space.xs }}>
          {RATES.map((r) => (
            <Pressable
              key={r.v}
              onPress={() => {
                update({ speechRate: r.v });
                setTimeout(() => speakItalian('Ciao! Come stai?'), 50);
              }}
              style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: Radius.sm, backgroundColor: settings.speechRate === r.v ? c.blueSoft : c.paper, borderWidth: 1, borderColor: settings.speechRate === r.v ? c.blue : c.border }}>
              <Txt bold tone={settings.speechRate === r.v ? 'blue' : 'ink'}>
                {r.l}
              </Txt>
            </Pressable>
          ))}
        </View>
        <Txt tone="inkSoft" size={13}>
          L&apos;app utilise la voix italienne de ton téléphone. Si elle manque, installe-la dans les réglages de synthèse vocale
          (Android) ou Accessibilité › Contenu énoncé (iPhone).
        </Txt>
      </Card>

      <Button label="Effacer ma progression" variant="danger" onPress={confirmReset} />
      <Txt tone="inkFaint" size={12} style={{ textAlign: 'center' }}>
        Classe d&apos;italiano · toutes les données restent sur ton appareil.
      </Txt>
      <Txt tone="inkFaint" size={11} style={{ textAlign: 'center' }}>
        {diagnostic()}
      </Txt>
    </Screen>
  );
}
