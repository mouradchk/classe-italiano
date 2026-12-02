import {
  requestRecordingPermissionsAsync,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, SpeakButton } from '@/components/ui/Button';
import { Card, Txt } from '@/components/ui/primitives';
import { Space } from '@/theme';

import { Choice } from '../inputs';
import type { ExProps } from './props';

/**
 * Oral : écouter le modèle, s'enregistrer, se réécouter puis s'auto-évaluer.
 * (La reconnaissance vocale automatique viendra en V2, avec un build natif.)
 */
export function SpeakExercise({ ex, locked, onChange }: ExProps<'speak'>) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recState = useAudioRecorderState(recorder);
  const player = useAudioPlayer(null);
  const [recorded, setRecorded] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [self, setSelf] = useState<boolean | null>(null);

  const start = async () => {
    setError(null);
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        setError("Autorise le micro pour t'enregistrer (ou évalue-toi en répétant à voix haute).");
        return;
      }
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      setError("L'enregistrement n'est pas disponible ici. Répète à voix haute puis évalue-toi.");
    }
  };

  const stop = async () => {
    await recorder.stop();
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
    setRecorded(recorder.uri);
  };

  const playMine = () => {
    if (!recorded) return;
    player.replace({ uri: recorded });
    player.play();
  };

  const rate = (ok: boolean) => {
    setSelf(ok);
    onChange({ type: 'self', ok });
  };

  return (
    <View style={{ gap: Space.md }}>
      <Txt tone="inkSoft">{ex.instruction ?? 'Écoute, puis répète à voix haute.'}</Txt>
      <Card style={{ gap: Space.sm }}>
        <View style={{ flexDirection: 'row', gap: Space.md, alignItems: 'center' }}>
          <SpeakButton text={ex.text} size={52} />
          <SpeakButton text={ex.text} size={44} slow />
          <Txt size={20} bold style={{ flex: 1 }}>
            {ex.text}
          </Txt>
        </View>
        <Txt tone="inkSoft" size={14} style={{ fontStyle: 'italic' }}>
          {ex.translation}
        </Txt>
      </Card>

      <View style={{ flexDirection: 'row', gap: Space.sm, flexWrap: 'wrap' }}>
        {recState.isRecording ? (
          <Button label="Stop" icon="⏹" variant="danger" onPress={stop} style={{ flex: 1 }} />
        ) : (
          <Button label={recorded ? 'Recommencer' : "M'enregistrer"} icon="🎙" variant="secondary" onPress={start} disabled={locked} style={{ flex: 1 }} />
        )}
        {recorded && !recState.isRecording ? (
          <Button label="Me réécouter" icon="▶️" variant="secondary" onPress={playMine} style={{ flex: 1 }} />
        ) : null}
      </View>
      {error ? (
        <Txt tone="amber" size={14}>
          {error}
        </Txt>
      ) : null}

      <Txt bold>Compare avec le modèle. Comment était ta prononciation ?</Txt>
      <View style={{ flexDirection: 'row', gap: Space.sm }}>
        <Choice label="👍 Bien dit" state={self === true ? 'selected' : 'idle'} disabled={locked} onPress={() => rate(true)} style={{ flex: 1 }} />
        <Choice label="🔁 À retravailler" state={self === false ? 'selected' : 'idle'} disabled={locked} onPress={() => rate(false)} style={{ flex: 1 }} />
      </View>
    </View>
  );
}
