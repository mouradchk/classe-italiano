import { StyleSheet, Text, View } from 'react-native';

import { Card, Hand, Txt } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/Screen';
import { EXAMS, UNITS, termOf, testIdOf } from '@/content';
import { SKILL_LABELS, type Skill } from '@/content/types';
import { bestGrade, isLessonDone } from '@/engine/progression';
import { appreciation, average, formatGrade, PASS_MARK } from '@/engine/scoring';
import { useProgress, type ProgressData } from '@/store/progress';
import { Font, Radius, Space, useColors } from '@/theme';

function bestAttempt(p: ProgressData, id: string) {
  const list = p.attempts[id];
  if (!list?.length) return undefined;
  return list.reduce((a, b) => (b.grade > a.grade ? b : a));
}

/** Histogramme des meilleures notes par unité, avec la ligne de validation à 10. */
function GradesChart({ data }: { data: { label: string; grade: number | null }[] }) {
  const c = useColors();
  const H = 140;
  return (
    <View accessibilityLabel="Graphique des notes par unité" style={{ gap: Space.xs }}>
      <View style={{ height: H + 20, flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
        <View pointerEvents="none" style={[styles.passLine, { bottom: (PASS_MARK / 20) * H, borderColor: c.inkFaint }]} />
        {data.map((d) => (
          <View key={d.label} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: H + 20 }}>
            {d.grade != null ? (
              <>
                <Txt size={11} bold tone="inkSoft">
                  {formatGrade(d.grade)}
                </Txt>
                <View
                  style={{
                    width: '70%',
                    maxWidth: 22,
                    height: Math.max(2, (d.grade / 20) * H),
                    backgroundColor: c.blue,
                    borderTopLeftRadius: 4,
                    borderTopRightRadius: 4,
                  }}
                />
              </>
            ) : (
              <View style={{ width: '70%', maxWidth: 22, height: 2, backgroundColor: c.grid }} />
            )}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 6, borderTopWidth: 1, borderTopColor: c.border, paddingTop: 4 }}>
        {data.map((d) => (
          <Txt key={d.label} size={11} tone="inkSoft" style={{ flex: 1, textAlign: 'center' }}>
            {d.label}
          </Txt>
        ))}
      </View>
      <Txt size={12} tone="inkFaint">
        Meilleure note à l&apos;interrogazione de chaque unité · pointillés : seuil de validation ({PASS_MARK}/20)
      </Txt>
    </View>
  );
}

export default function Pagella() {
  const p = useProgress();
  const c = useColors();
  const terms = [...new Set(UNITS.map(termOf))];

  const testGrades = UNITS.map((u) => bestGrade(p, testIdOf(u))).filter((g): g is number => g != null);
  const examGrades = EXAMS.map((e) => bestGrade(p, e.id)).filter((g): g is number => g != null);
  const general = average([...testGrades, ...examGrades]);

  const skillGrades: Record<Skill, number[]> = { grammatica: [], lessico: [], ascolto: [], scrittura: [] };
  for (const id of [...UNITS.map(testIdOf), ...EXAMS.map((e) => e.id)]) {
    const a = bestAttempt(p, id);
    if (a) for (const [s, g] of Object.entries(a.bySkill) as [Skill, number][]) skillGrades[s].push(g);
  }
  const lessonsDone = UNITS.flatMap((u) => u.lessons).filter((l) => isLessonDone(p, l)).length;
  const lessonsTotal = UNITS.flatMap((u) => u.lessons).length;
  const hwDone = Object.keys(p.homework).length;

  return (
    <Screen>
      <Card style={{ alignItems: 'center', gap: Space.xs }}>
        <Txt bold tone="inkSoft" size={13}>
          PAGELLA · LIVELLO A1{p.settings.studentName ? ` · ${p.settings.studentName.toUpperCase()}` : ''}
        </Txt>
        <Txt tone="inkSoft">Moyenne générale</Txt>
        <Hand size={56} tone={general == null ? 'inkFaint' : general >= PASS_MARK ? 'green' : 'red'}>
          {formatGrade(general)}
          <Text style={{ fontFamily: Font.hand, fontSize: 26, color: c.inkSoft }}>/20</Text>
        </Hand>
        {general != null ? <Txt bold>{appreciation(general).label}</Txt> : <Txt tone="inkSoft">Pas encore de note : passe ta première interrogazione !</Txt>}
      </Card>

      <View style={{ flexDirection: 'row', gap: Space.sm }}>
        {[
          { n: `${lessonsDone}/${lessonsTotal}`, l: 'leçons' },
          { n: String(hwDone), l: 'devoirs rendus' },
          { n: String(p.studyDays.length), l: 'jours de travail' },
        ].map((k) => (
          <Card key={k.l} style={{ flex: 1, alignItems: 'center', padding: Space.sm }}>
            <Hand size={28}>{k.n}</Hand>
            <Txt size={12} tone="inkSoft" style={{ textAlign: 'center' }}>
              {k.l}
            </Txt>
          </Card>
        ))}
      </View>

      <Hand size={26}>Per materia</Hand>
      <Card style={{ padding: 0 }}>
        {(Object.keys(skillGrades) as Skill[]).map((s, i) => {
          const g = average(skillGrades[s]);
          return (
            <View key={s} style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.grid }]}>
              <Txt style={{ flex: 1 }}>{SKILL_LABELS[s]}</Txt>
              <Txt bold tone={g == null ? 'inkFaint' : g >= PASS_MARK ? 'green' : 'red'}>
                {formatGrade(g)}
                {g != null ? '/20' : ''}
              </Txt>
            </View>
          );
        })}
      </Card>

      {terms.map((term) => {
        const units = UNITS.filter((u) => termOf(u) === term);
        const exams = EXAMS.filter((e) => e.term === term);
        return (
          <View key={term} style={{ gap: Space.sm }}>
            <Hand size={26}>{term}° trimestre</Hand>
            <Card style={{ padding: 0 }}>
              <View style={[styles.row, { backgroundColor: c.blueSoft }]}>
                <Txt bold size={13} tone="blue" style={{ flex: 2 }}>
                  Unité
                </Txt>
                <Txt bold size={13} tone="blue" style={{ flex: 1, textAlign: 'center' }}>
                  Devoirs
                </Txt>
                <Txt bold size={13} tone="blue" style={{ flex: 1, textAlign: 'right' }}>
                  Contrôle
                </Txt>
              </View>
              {units.map((u) => {
                const best = bestGrade(p, testIdOf(u));
                const hw = average(u.lessons.map((l) => p.homework[l.id]?.grade).filter((g): g is number => g != null));
                const tries = p.attempts[testIdOf(u)]?.length ?? 0;
                return (
                  <View key={u.id} style={[styles.row, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.grid }]}>
                    <View style={{ flex: 2 }}>
                      <Txt bold size={15}>
                        {u.number}. {u.title}
                      </Txt>
                      {best != null ? (
                        <Txt size={12} tone="inkSoft">
                          {appreciation(best).label}
                          {tries > 1 ? ` · ${tries} essais` : ''}
                        </Txt>
                      ) : null}
                    </View>
                    <Txt style={{ flex: 1, textAlign: 'center' }} tone={hw == null ? 'inkFaint' : 'ink'}>
                      {formatGrade(hw)}
                    </Txt>
                    <Txt bold style={{ flex: 1, textAlign: 'right' }} tone={best == null ? 'inkFaint' : best >= PASS_MARK ? 'green' : 'red'}>
                      {formatGrade(best)}
                    </Txt>
                  </View>
                );
              })}
              {exams.map((e) => {
                const best = bestGrade(p, e.id);
                return (
                  <View key={e.id} style={[styles.row, { borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.amberSoft }]}>
                    <Txt bold size={15} style={{ flex: 3 }}>
                      🎓 {e.title}
                    </Txt>
                    <Txt bold style={{ flex: 1, textAlign: 'right' }} tone={best == null ? 'inkFaint' : best >= PASS_MARK ? 'green' : 'red'}>
                      {formatGrade(best)}
                    </Txt>
                  </View>
                );
              })}
            </Card>
          </View>
        );
      })}

      {testGrades.length ? (
        <>
          <Hand size={26}>Andamento</Hand>
          <Card>
            <GradesChart data={UNITS.map((u) => ({ label: `U${u.number}`, grade: bestGrade(p, testIdOf(u)) }))} />
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Space.md, paddingVertical: 10, borderRadius: Radius.sm },
  passLine: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderStyle: 'dashed' },
});
