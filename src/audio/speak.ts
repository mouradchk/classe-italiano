/** Synthèse vocale italienne (voix du téléphone). */
import * as Speech from 'expo-speech';

import { useProgress } from '@/store/progress';

export function speakItalian(text: string, opts: { slow?: boolean } = {}) {
  const rate = useProgress.getState().settings.speechRate * (opts.slow ? 0.65 : 1);
  Speech.stop();
  // Retire les indications de prononciation entre guillemets et les « … » finaux.
  const clean = text.replace(/«[^»]*»/g, '').replace(/…/g, '');
  Speech.speak(clean, { language: 'it-IT', rate });
}

export function stopSpeaking() {
  Speech.stop();
}
