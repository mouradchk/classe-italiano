# Classe d'italiano 🇮🇹

Application mobile (iOS / Android / web) pour apprendre l'italien **comme à l'école**, pensée pour les francophones débutants (niveau A1).

- **Leçons** en pages de cahier : règles au tableau noir, pièges pour les francophones, dialogues et exemples à écouter
- **8 types d'exercices** : QCM (avec audio), texte à trous, traduction (saisie ou banque de mots), appariement, remise en ordre, conjugaison, dictée, oral (s'enregistrer et se réécouter)
- **Devoirs** après chaque leçon, **interrogazione** notée sur 20 en fin d'unité, **examens** de fin de trimestre
- **Pagella** (bulletin) : moyennes par unité, par compétence et générale
- **Révisions** quotidiennes par répétition espacée (vocabulaire et conjugaisons)
- Correction tolérante : un accent oublié = demi-point avec remarque
- Tout reste sur le téléphone, fonctionne hors ligne

## Lancer l'app sur ton téléphone

1. Installe **Expo Go** (App Store / Play Store).
2. Sur ton ordinateur (Node.js 20+) :

```bash
npm install
```

```bash
npx expo start
```

3. Scanne le QR code avec l'appareil photo (iPhone) ou avec Expo Go (Android).

Version web : `npm run web`.

## Développement

```bash
npm test          # moteur de correction, notes, révisions + validation du contenu
npm run typecheck
npm run lint
```

### Organisation

```
src/app/                 écrans (Expo Router)
  (tabs)/                Cartable, Programme, Révisions, Cahier, Bulletin
  lezione/ esercizi/ verifica/ fiche/ unita/ impostazioni
src/content/             programme pédagogique
  a1/unit-XX.json        une unité = vocabulaire, verbes, leçons, devoirs, contrôle
  a1/exams.json          examens de fin de trimestre
  schema.ts              schéma (zod) du contenu
src/engine/              correction, notes /20, répétition espacée, progression
src/store/progress.ts    progression stockée localement
src/components/          exercices, leçons, composants d'interface
tests/                   tests Jest
```

### Ajouter du contenu

Crée `src/content/a1/unit-XX.json` sur le modèle de `unit-01.json`, ajoute-le à la liste `UNITS` dans `src/content/index.ts`, puis lance `npm test` : le test de contenu vérifie le schéma, les références et la cohérence de chaque exercice.
