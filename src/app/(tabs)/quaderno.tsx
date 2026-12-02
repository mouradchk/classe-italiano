import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { VocabRow } from '@/components/lesson/Blocks';
import { Card, Hand, Txt } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/Screen';
import { UNITS } from '@/content';
import { normalize, stripAccents } from '@/engine/grading';
import { isUnitUnlocked } from '@/engine/progression';
import { useProgress } from '@/store/progress';
import { Font, Radius, useColors } from '@/theme';

export default function Quaderno() {
  const p = useProgress();
  const c = useColors();
  const [tab, setTab] = useState<'vocab' | 'grammar'>('vocab');
  const [query, setQuery] = useState('');
  const units = UNITS.filter((u) => isUnitUnlocked(p, u));
  const q = stripAccents(normalize(query));
  const match = (s: string) => stripAccents(normalize(s)).includes(q);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', backgroundColor: c.card, borderRadius: Radius.md, padding: 4, borderWidth: 1, borderColor: c.border }}>
        {(['vocab', 'grammar'] as const).map((t) => (
          <Pressable
            key={t}
            onPress={() => setTab(t)}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === t }}
            style={{ flex: 1, paddingVertical: 8, borderRadius: Radius.sm, backgroundColor: tab === t ? c.blueSoft : 'transparent', alignItems: 'center' }}>
            <Txt bold tone={tab === t ? 'blue' : 'inkSoft'}>
              {t === 'vocab' ? 'Vocabolario' : 'Grammatica'}
            </Txt>
          </Pressable>
        ))}
      </View>

      {tab === 'vocab' ? (
        <>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Cerca… / Rechercher un mot"
            placeholderTextColor={c.inkFaint}
            autoCapitalize="none"
            autoCorrect={false}
            style={{ fontFamily: Font.bodyBold, fontSize: 16, color: c.ink, backgroundColor: c.card, borderColor: c.border, borderWidth: 1, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 10 }}
          />
          {units.map((u) => {
            const items = u.vocab.filter((v) => !q || match(v.it) || match(v.fr));
            if (!items.length) return null;
            return (
              <Card key={u.id} style={{ gap: 0 }}>
                <Hand size={22}>
                  {u.emoji} Unità {u.number} · {u.title}
                </Hand>
                {items.map((v) => (
                  <VocabRow key={v.id} item={v} />
                ))}
              </Card>
            );
          })}
        </>
      ) : (
        units.map((u) => (
          <Pressable key={u.id} onPress={() => router.push(`/fiche/${u.id}`)} accessibilityRole="button">
            <Card style={{ gap: 4 }}>
              <Hand size={22}>
                {u.emoji} Unità {u.number} · {u.title}
              </Hand>
              {u.summary.slice(0, 2).map((s) => (
                <Txt key={s} size={14} tone="inkSoft" numberOfLines={1}>
                  • {s}
                </Txt>
              ))}
              <Txt size={14} bold tone="blue">
                Ouvrir la fiche →
              </Txt>
            </Card>
          </Pressable>
        ))
      )}
    </Screen>
  );
}
