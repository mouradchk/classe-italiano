import { Pressable, StyleSheet, View } from 'react-native';

import { speakItalian } from '@/audio/speak';
import { SpeakButton } from '@/components/ui/Button';
import { Blackboard, Card, Hand, Pill, Rich, Txt } from '@/components/ui/primitives';
import { findVocab } from '@/content';
import { PERSONS } from '@/content/schema';
import type { LessonBlock, Unit, Verb, VocabItem } from '@/content/types';
import { Radius, Space, useColors } from '@/theme';

export function VerbTable({ verb }: { verb: Verb }) {
  const c = useColors();
  return (
    <Card style={{ gap: Space.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Hand size={26}>
          {verb.inf} <Txt tone="inkSoft">({verb.fr}) — {verb.tense}</Txt>
        </Hand>
        <SpeakButton text={verb.forms.map((f, i) => `${PERSONS[i].split('/')[0]} ${f}`).join(', ')} size={36} />
      </View>
      {verb.forms.map((f, i) => (
        <Pressable
          key={i}
          onPress={() => speakItalian(f)}
          accessibilityRole="button"
          accessibilityLabel={`${PERSONS[i]} ${f}`}
          style={[styles.verbRow, { borderBottomColor: c.grid }]}>
          <Txt tone="inkSoft" style={{ width: 72 }}>
            {PERSONS[i]}
          </Txt>
          <Txt bold tone="blue" size={18}>
            {f}
          </Txt>
        </Pressable>
      ))}
    </Card>
  );
}

export function VocabRow({ item }: { item: VocabItem }) {
  const c = useColors();
  return (
    <Pressable
      onPress={() => speakItalian(item.it)}
      accessibilityRole="button"
      accessibilityLabel={`${item.it} : ${item.fr}`}
      style={[styles.vocabRow, { borderBottomColor: c.grid }]}>
      <View style={{ flex: 1 }}>
        <Txt bold tone="blue" size={17}>
          {item.it}
          {item.g ? <Txt size={12} tone="inkFaint">{`  ${item.g === 'm' ? 'masc.' : 'fém.'}`}</Txt> : null}
        </Txt>
        {item.example ? (
          <Txt size={13} tone="inkSoft" style={{ fontStyle: 'italic' }}>
            {item.example.it} — {item.example.fr}
          </Txt>
        ) : null}
      </View>
      <Txt tone="inkSoft" style={{ flex: 1, textAlign: 'right' }}>
        {item.fr}
      </Txt>
      <Txt size={14}>🔊</Txt>
    </Pressable>
  );
}

/** Rendu d'un bloc de cours. */
export function Block({ block, unit }: { block: LessonBlock; unit: Unit }) {
  const c = useColors();
  switch (block.type) {
    case 'text':
      return <Rich size={17}>{block.body}</Rich>;

    case 'rule':
      return (
        <Blackboard title={block.title}>
          <Rich size={16} tone="chalk">
            {block.body}
          </Rich>
        </Blackboard>
      );

    case 'attention':
      return (
        <View style={[styles.attention, { backgroundColor: c.amberSoft, borderLeftColor: c.amber }]}>
          <Txt bold tone="amber">
            ⚠️ Attention, piège !
          </Txt>
          <Rich size={15}>{block.body}</Rich>
        </View>
      );

    case 'table':
      return (
        <Card style={{ padding: 0 }}>
          {block.title ? (
            <Hand size={22} style={{ padding: Space.md, paddingBottom: Space.xs }}>
              {block.title}
            </Hand>
          ) : null}
          <View style={[styles.tr, { backgroundColor: c.blueSoft }]}>
            {block.headers.map((h, i) => (
              <Txt key={i} bold size={13} tone="blue" style={styles.td}>
                {h}
              </Txt>
            ))}
          </View>
          {block.rows.map((row, r) => (
            <Pressable
              key={r}
              disabled={block.speak == null}
              onPress={() => block.speak != null && speakItalian(row[block.speak])}
              style={[styles.tr, { borderTopColor: c.grid, borderTopWidth: StyleSheet.hairlineWidth }]}>
              {row.map((cell, i) => (
                <Txt key={i} size={14} bold={i === 0} tone={i === block.speak ? 'blue' : 'ink'} style={styles.td}>
                  {cell}
                  {i === block.speak ? ' 🔊' : ''}
                </Txt>
              ))}
            </Pressable>
          ))}
        </Card>
      );

    case 'examples':
      return (
        <View style={{ gap: Space.sm }}>
          <Pill label="Esempi" />
          {block.items.map((it, i) => (
            <Pressable
              key={i}
              onPress={() => speakItalian(it.it)}
              accessibilityRole="button"
              style={{ flexDirection: 'row', gap: Space.sm, alignItems: 'flex-start' }}>
              <Txt size={14}>🔊</Txt>
              <View style={{ flex: 1 }}>
                <Txt bold tone="blue" size={17}>
                  {it.it}
                </Txt>
                <Txt tone="inkSoft" size={14}>
                  {it.fr}
                </Txt>
              </View>
            </Pressable>
          ))}
        </View>
      );

    case 'dialogue':
      return (
        <Card style={{ gap: Space.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Hand size={24}>💬 {block.title}</Hand>
            <SpeakButton text={block.lines.map((l) => l.it).join(' ')} size={40} />
          </View>
          {block.lines.map((l, i) => {
            const left = block.lines.findIndex((x) => x.who === l.who) % 2 === 0;
            return (
              <Pressable
                key={i}
                onPress={() => speakItalian(l.it)}
                accessibilityRole="button"
                accessibilityLabel={`${l.who} : ${l.it}`}
                style={[
                  styles.bubble,
                  {
                    alignSelf: left ? 'flex-start' : 'flex-end',
                    backgroundColor: left ? c.blueSoft : c.greenSoft,
                  },
                ]}>
                <Txt size={12} bold tone="inkSoft">
                  {l.who}
                </Txt>
                <Txt bold size={16}>
                  {l.it}
                </Txt>
                <Txt size={13} tone="inkSoft">
                  {l.fr}
                </Txt>
              </Pressable>
            );
          })}
        </Card>
      );

    case 'vocab': {
      const items = block.ids.map((id) => findVocab(unit, id)).filter((v): v is VocabItem => !!v);
      return (
        <Card style={{ gap: 0 }}>
          <Hand size={22}>📒 {block.title ?? 'Vocabolario'}</Hand>
          {items.map((v) => (
            <VocabRow key={v.id} item={v} />
          ))}
        </Card>
      );
    }

    case 'verb': {
      const verb = unit.verbs.find((v) => v.id === block.id);
      return verb ? <VerbTable verb={verb} /> : null;
    }
  }
}

const styles = StyleSheet.create({
  verbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  vocabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  attention: { borderLeftWidth: 4, borderRadius: Radius.sm, padding: Space.md, gap: Space.xs },
  tr: { flexDirection: 'row', paddingHorizontal: Space.sm },
  td: { flex: 1, paddingVertical: 8, paddingHorizontal: 4 },
  bubble: { maxWidth: '85%', borderRadius: Radius.md, paddingHorizontal: 12, paddingVertical: 8 },
});
