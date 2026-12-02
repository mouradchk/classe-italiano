#!/usr/bin/env node
/**
 * Génère une page HTML lisible d'une ou plusieurs unités (cours, exercices
 * avec leurs réponses, contrôle) pour la relecture pédagogique.
 *
 *   node scripts/review-page.mjs src/content/a1/unit-01.json > relecture.html
 */
import { readFileSync } from 'node:fs';

const files = process.argv.slice(2);
if (!files.length) {
  console.error('Usage : node scripts/review-page.mjs <unit.json>...');
  process.exit(1);
}
const parsed = files.map((f) => JSON.parse(readFileSync(f, 'utf8')));
// Un fichier contenant un tableau = les examens (exams.json).
const units = parsed.filter((x) => !Array.isArray(x));
const exams = parsed.filter(Array.isArray).flat();

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rich = (s) =>
  esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');

const PERSONS = ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'];
const SKILLS = { grammatica: 'Grammaire', lessico: 'Vocabulaire', ascolto: 'Oral', scrittura: 'Écrit' };
const TYPES = {
  mcq: 'QCM',
  fill: 'Texte à trous',
  translate: 'Traduction',
  match: 'Associer',
  order: "Remettre dans l'ordre",
  conjugate: 'Conjugaison',
  dictation: 'Dictée',
  speak: 'Oral',
};

function verbTable(verb) {
  return `<table class="verb"><caption><span class="hand">${esc(verb.inf)}</span> (${esc(verb.fr)}) · ${esc(verb.tense)}</caption>
${verb.forms.map((f, i) => `<tr><th>${PERSONS[i]}</th><td>${esc(f)}</td></tr>`).join('')}</table>`;
}

function block(b, unit) {
  switch (b.type) {
    case 'text':
      return `<p>${rich(b.body)}</p>`;
    case 'rule':
      return `<div class="board"><h4 class="hand">${esc(b.title)}</h4><p>${rich(b.body)}</p></div>`;
    case 'attention':
      return `<div class="attention"><b>Attention, piège !</b><p>${rich(b.body)}</p></div>`;
    case 'table':
      return `<div class="scroll"><table class="grid">${b.title ? `<caption class="hand">${esc(b.title)}</caption>` : ''}
<tr>${b.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>
${b.rows.map((r) => `<tr>${r.map((c, i) => `<td${i === b.speak ? ' class="it"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    case 'examples':
      return `<ul class="examples">${b.items.map((x) => `<li><span class="it">${esc(x.it)}</span><span class="fr">${esc(x.fr)}</span></li>`).join('')}</ul>`;
    case 'dialogue':
      return `<div class="dialogue"><h4 class="hand">${esc(b.title)}</h4>${b.lines
        .map((l) => `<p><b>${esc(l.who)}</b> <span class="it">${esc(l.it)}</span><br><span class="fr">${esc(l.fr)}</span></p>`)
        .join('')}</div>`;
    case 'vocab': {
      const items = b.ids.map((id) => unit.vocab.find((v) => v.id === id)).filter(Boolean);
      return `<details class="vocab"><summary>${esc(b.title ?? 'Vocabulaire')} · ${items.length} mots</summary>
<table>${items.map((v) => `<tr><td class="it">${esc(v.it)}</td><td>${esc(v.fr)}</td></tr>`).join('')}</table></details>`;
    }
    case 'verb': {
      const v = unit.verbs.find((x) => x.id === b.id);
      return v ? verbTable(v) : '';
    }
  }
  return '';
}

function exercise(ex, n) {
  const head = `<div class="ex-head"><span class="num">${n}</span><span class="tag">${TYPES[ex.type]}</span><span class="tag soft">${SKILLS[ex.skill]}</span>${
    ex.points ? `<span class="tag soft">${ex.points} pts</span>` : ''
  }<code>${esc(ex.id)}</code></div>`;
  let body = '';
  switch (ex.type) {
    case 'mcq':
      body = `<p class="q">${rich(ex.prompt)}</p>${ex.audio ? `<p class="audio">Audio : <span class="it">${esc(ex.audio)}</span></p>` : ''}
<ul class="choices">${ex.choices.map((c, i) => `<li class="${i === ex.answer ? 'ok' : ''}">${esc(c)}</li>`).join('')}</ul>`;
      break;
    case 'fill': {
      let i = 0;
      const filled = esc(ex.sentence).replace(/___/g, () => `<mark>${esc(ex.answers[i++].join(' / '))}</mark>`);
      body = `<p class="q it-plain">${filled}</p>${ex.translation ? `<p class="fr">${esc(ex.translation)}</p>` : ''}${
        ex.choices ? `<p class="meta">Étiquettes : ${ex.choices.map(esc).join(' · ')}</p>` : ''
      }`;
      break;
    }
    case 'translate':
      body = `<p class="q">${ex.direction === 'fr-it' ? 'FR → IT' : 'IT → FR'} : <b>${esc(ex.source)}</b></p>
<p class="answer">${ex.answers.map(esc).join('<br>')}</p>${ex.wordBank ? `<p class="meta">Banque de mots : ${ex.wordBank.map(esc).join(' · ')}</p>` : ''}`;
      break;
    case 'match':
      body = `<table class="pairs">${ex.pairs.map(([a, b]) => `<tr><td class="it">${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>`;
      break;
    case 'order':
      body = `${ex.translation ? `<p class="fr">« ${esc(ex.translation)} »</p>` : ''}<p class="answer">${esc(ex.words.join(' '))}${
        ex.alternatives ? `<br>${ex.alternatives.map(esc).join('<br>')}` : ''
      }</p>`;
      break;
    case 'conjugate': {
      const persons = ex.persons ?? [0, 1, 2, 3, 4, 5];
      body = `<p class="q"><b>${esc(ex.verb)}</b> · ${esc(ex.tense)}</p><p class="answer">${persons
        .map((p) => `${PERSONS[p]} <b>${esc(ex.forms[p])}</b>`)
        .join(' · ')}</p>`;
      break;
    }
    case 'dictation':
      body = `<p class="answer">${esc(ex.text)}</p>${ex.translation ? `<p class="fr">${esc(ex.translation)}</p>` : ''}`;
      break;
    case 'speak':
      body = `<p class="answer">${esc(ex.text)}</p><p class="fr">${esc(ex.translation)}</p>`;
      break;
  }
  const expl = ex.explanation ? `<p class="expl">${rich(ex.explanation)}</p>` : '';
  const instr = ex.instruction ? `<p class="meta">Consigne : ${esc(ex.instruction)}</p>` : '';
  return `<li class="ex">${head}${instr}${body}${expl}</li>`;
}

const exList = (list) => `<ol class="exs">${list.map((e, i) => exercise(e, i + 1)).join('')}</ol>`;

function unitHtml(u) {
  return `<section class="unit" id="${u.id}">
<header class="unit-head"><p class="eyebrow">Unità ${u.number} · niveau A1</p><h2 class="hand">${esc(u.title)}</h2><p class="sub">${esc(u.subtitle)}</p>
<p class="stats">${u.lessons.length} leçons · ${u.vocab.length} mots · ${u.verbs.length} verbes · ${
    u.lessons.reduce((s, l) => s + l.exercises.length + l.homework.length, 0) + u.test.length
  } exercices</p></header>
<div class="objectives"><b>Objectifs</b><ul>${u.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}</ul></div>
${u.lessons
  .map(
    (l, i) => `<article class="lesson" id="${l.id}">
<h3 class="hand">Lezione ${i + 1} · ${esc(l.title)}</h3><p class="sub">${esc(l.subtitle)}</p>
<div class="page">${l.blocks.map((b) => block(b, u)).join('\n')}</div>
<h4 class="part">Exercices d'entraînement <span>(correction immédiate)</span></h4>${exList(l.exercises)}
<h4 class="part">Devoirs <span>(après la leçon)</span></h4>${exList(l.homework)}
</article>`,
  )
  .join('\n')}
<article class="lesson" id="${u.id}-test"><h3 class="hand">Interrogazione · contrôle noté sur 20</h3>
<p class="sub">Sans aide, correction à la fin. Il faut 10/20 pour valider l'unité. L'oral n'est pas noté.</p>${exList(u.test)}</article>
<article class="lesson"><h3 class="hand">Fiche de révision</h3><div class="board"><ul>${u.summary.map((s) => `<li>${rich(s)}</li>`).join('')}</ul></div>
<details class="vocab" open><summary>Tout le vocabulaire · ${u.vocab.length} mots</summary><table>${u.vocab
    .map((v) => `<tr><td class="it">${esc(v.it)}</td><td>${esc(v.fr)}</td></tr>`)
    .join('')}</table></details>
${u.verbs.map(verbTable).join('')}</article>
</section>`;
}

function examHtml(e) {
  return `<section class="unit" id="${e.id}">
<header class="unit-head"><p class="eyebrow">Examen · ${e.term}° trimestre</p><h2 class="hand">${esc(e.title)}</h2>
<p class="sub">Unités ${e.fromUnit} à ${e.afterUnit} · ${e.exercises.length} questions · noté sur 20</p></header>
${exList(e.exercises)}</section>`;
}

const title = !units.length ? 'Esami' : units.length === 1 ? `Unità ${units[0].number} · ${units[0].title}` : `Unità ${units[0].number} à ${units.at(-1).number}`;

process.stdout.write(`<title>${esc(title)}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800&family=Patrick+Hand&display=swap">
<style>
/* Mise en page : un cahier d'écolier, une colonne de lecture, marge rouge à gauche. */
:root{
  --paper:#FBF7EE; --card:#FFFFFF; --grid:#DCE6F1; --margin:#E39A9A;
  --ink:#1E2A3B; --soft:#5D677A; --faint:#98A0AE; --line:#E4DCCB;
  --blue:#1F4E9E; --blue-bg:#E6EEFA; --green:#0B7A3E; --green-bg:#E3F2E8;
  --amber:#9A5B00; --amber-bg:#FFF2D6; --board:#264A3B; --chalk:#F4F1E8; --frame:#8B5E3C;
  --hand:'Patrick Hand','Comic Sans MS',cursive; --body:'Nunito',system-ui,sans-serif;
}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){
  --paper:#14171C; --card:#1D2229; --grid:#262D36; --margin:#7A4040;
  --ink:#ECE8DF; --soft:#AEB5C1; --faint:#717A88; --line:#2E353F;
  --blue:#8DB2F2; --blue-bg:#1C2A42; --green:#4CC487; --green-bg:#173527;
  --amber:#F2B54A; --amber-bg:#3A2E14; --board:#1D3A2E; --frame:#5E4029; color-scheme:dark}}
:root[data-theme="dark"]{
  --paper:#14171C; --card:#1D2229; --grid:#262D36; --margin:#7A4040;
  --ink:#ECE8DF; --soft:#AEB5C1; --faint:#717A88; --line:#2E353F;
  --blue:#8DB2F2; --blue-bg:#1C2A42; --green:#4CC487; --green-bg:#173527;
  --amber:#F2B54A; --amber-bg:#3A2E14; --board:#1D3A2E; --frame:#5E4029; color-scheme:dark}
body{background:var(--paper);color:var(--ink);font:16px/1.55 var(--body);
  padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:24px 64px}
main{max-width:46rem;margin:0 auto;display:flex;flex-direction:column;gap:24px}
.hand{font-family:var(--hand);font-weight:400;text-wrap:balance;margin:0}
h1.hand{font-size:2.6rem;line-height:1.1}
.intro{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 20px}
.intro ul{margin:.4rem 0 0;padding-left:1.2rem}
.intro p{margin:.3rem 0}
.intro a{color:var(--blue)}
.unit{display:flex;flex-direction:column;gap:24px}
.unit-head h2{font-size:3rem;line-height:1}
.eyebrow{margin:0;font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;font-weight:800;color:#C62828}
.sub{margin:.2rem 0 0;color:var(--soft);font-weight:700}
.stats{margin:.4rem 0 0;color:var(--faint);font-size:.9rem;font-variant-numeric:tabular-nums}
.objectives{background:var(--blue-bg);border-radius:14px;padding:14px 18px;color:var(--ink)}
.objectives b{color:var(--blue)}
.objectives ul{margin:.3rem 0 0;padding-left:1.2rem}
.lesson{display:flex;flex-direction:column;gap:12px}
.lesson>h3{font-size:2rem;border-bottom:2px solid var(--margin);padding-bottom:4px}
.page{position:relative;background-color:var(--card);border:1px solid var(--line);border-radius:14px;
  padding:18px 18px 18px 40px;display:flex;flex-direction:column;gap:14px;
  background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);
  background-size:22px 22px}
.page::before{content:"";position:absolute;top:0;bottom:0;left:24px;width:2px;background:var(--margin)}
.page p{margin:0}
.it{color:var(--blue);font-weight:700}
.fr{color:var(--soft);font-size:.92rem}
em{color:var(--blue);font-style:italic}
.board{background:var(--board);color:var(--chalk);border:6px solid var(--frame);border-radius:12px;padding:12px 16px}
.board em{color:#FFE08A}
.board h4{font-size:1.5rem;color:var(--chalk)}
.board p,.board ul{margin:.2rem 0 0}
.board ul{padding-left:1.1rem}
.board li+li{margin-top:.3rem}
.attention{background:var(--amber-bg);border-left:4px solid var(--amber);border-radius:8px;padding:10px 14px}
.attention b{color:var(--amber)}
.attention p{margin:.2rem 0 0}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:.94rem}
td,th{text-align:left;padding:6px 8px;border-bottom:1px solid var(--grid);vertical-align:top}
.grid{background:var(--card)}
.grid caption,.verb caption{text-align:left;font-size:1.3rem;padding:4px 0}
.grid th{background:var(--blue-bg);color:var(--blue);font-size:.8rem}
.verb{max-width:22rem;background:var(--card);border:1px solid var(--line);border-radius:12px}
.verb th{color:var(--soft);font-weight:400;width:5.5rem}
.verb td{color:var(--blue);font-weight:800}
.examples{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.examples li{display:flex;flex-direction:column}
.dialogue{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 16px}
.dialogue h4{font-size:1.4rem}
.dialogue p{margin:.5rem 0 0}
.vocab{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px}
.vocab summary{cursor:pointer;font-weight:800}
.vocab summary:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
.part{margin:8px 0 0;font-size:1.05rem}
.part span{color:var(--faint);font-weight:400}
.exs{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.ex{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;min-width:0}
.ex p{margin:.35rem 0 0}
.ex-head{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.num{font-family:var(--hand);font-size:1.3rem;color:var(--soft);min-width:1.4rem}
.tag{font-size:.72rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:1px 8px;border-radius:999px;background:var(--blue-bg);color:var(--blue)}
.tag.soft{background:transparent;border:1px solid var(--line);color:var(--soft)}
code{margin-left:auto;font-size:.75rem;color:var(--faint)}
.q{font-weight:700}
.audio{color:var(--soft)}
.choices{margin:.4rem 0 0;padding-left:1.2rem}
.choices li.ok{color:var(--green);font-weight:800}
.choices li.ok::after{content:"  ✓ bonne réponse";font-size:.8rem;font-weight:700}
mark{background:var(--green-bg);color:var(--green);font-weight:800;padding:0 4px;border-radius:4px}
.answer{color:var(--green);font-weight:800}
.meta{color:var(--faint);font-size:.88rem}
.expl{color:var(--soft);font-size:.9rem;border-top:1px dashed var(--line);padding-top:6px}
.pairs td{padding:4px 8px}
@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
</style>
<main>
<header><p class="eyebrow">Classe d'italiano · relecture du contenu</p><h1 class="hand">${esc(title)}</h1></header>
<div class="intro">
<p><b>Ce que tu peux vérifier pendant ta lecture :</b></p>
<ul>
<li>le niveau : est-ce trop facile ou trop dur pour un vrai débutant ?</li>
<li>la longueur des leçons et le nombre d'exercices ;</li>
<li>le ton et la clarté des explications en français ;</li>
<li>les réponses acceptées (en vert) : en manque-t-il ?</li>
</ul>
<p>Chaque exercice porte un code (ex. <code style="margin:0">u01-l1-e3</code>) : cite-le dans ton message pour une correction précise.</p>
</div>
${units.length > 1 ? `<nav class="intro"><b>Sommaire</b><ul>${units.map((u) => `<li><a href="#${u.id}">Unità ${u.number} · ${esc(u.title)}</a></li>`).join('')}${exams.map((e) => `<li><a href="#${e.id}">${esc(e.title)}</a></li>`).join('')}</ul></nav>` : ''}
${units.map(unitHtml).join('\n')}
${exams.map(examHtml).join('\n')}
</main>
`);
